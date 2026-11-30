import { ForbiddenException, HttpException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AccountStatus, ApprovalStatus, AuthUser, RoleType } from '@rental-platform/types';
import { PrismaService } from '../../database/prisma.service';
import { DashboardService } from '../dashboard/dashboard.service';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';

const PASSWORD = 'Original-Pass1';

function createServices(config: Record<string, unknown> = {}) {
  const prisma = {
    isHealthy: jest.fn().mockResolvedValue(false),
  } as unknown as PrismaService;
  const configService = new ConfigService({ nodeEnv: 'test', ...config });
  const auth = new AuthService(
    prisma,
    new JwtService({ secret: 'test-secret', signOptions: { expiresIn: '15m' } }),
    configService,
    new EmailService(configService),
  );
  return { auth, dashboard: new DashboardService(prisma, auth) };
}

async function provision(auth: AuthService, email: string, role: RoleType) {
  const { id } = await auth.provisionAdminUser({ email, name: email, password: PASSWORD, role });
  return (await auth.getUserById(id)) as AuthUser;
}

async function registerCustomer(auth: AuthService, email: string): Promise<AuthUser> {
  await auth.register({
    email,
    name: 'Customer',
    password: PASSWORD,
    confirmPassword: PASSWORD,
    role: RoleType.CUSTOMER,
    termsAccepted: true,
  });
  const user = auth.getAllUsers().find((u) => u.email === email)!;
  auth.updateUserStatusInMemory(user.id, AccountStatus.ACTIVE);
  return (await auth.getUserById(user.id)) as AuthUser;
}

describe('Auth security regressions', () => {
  it('has no built-in passwords for the default administrator', async () => {
    const { auth } = createServices();
    await provision(auth, 'admin@jainsolutions.com', RoleType.SUPER_ADMIN);

    for (const password of ['admin', 'Admin@JainSolutions2026!']) {
      const credentials = { email: 'admin@jainsolutions.com', password };
      await expect(auth.login(credentials)).rejects.toThrow(UnauthorizedException);
      await expect(auth.adminLogin(credentials)).rejects.toThrow(UnauthorizedException);
    }
  });

  it('does not reset an existing administrator on startup', async () => {
    const { auth } = createServices({ admin: { email: 'ops@example.com', password: 'From-Env-123' } });
    await auth.ensureDefaultAdmin();
    const admin = auth.getAllUsers().find((u) => u.email === 'ops@example.com')!;
    await auth.changePassword(admin.id, 'From-Env-123', 'Rotated-Pass1', 'Rotated-Pass1');

    await auth.ensureDefaultAdmin();

    const login = auth.adminLogin({ email: 'ops@example.com', password: 'Rotated-Pass1' });
    await expect(login).resolves.toBeDefined();
  });

  it('locks an account key after repeated failures', async () => {
    const { auth } = createServices();
    const attempt = () => auth.login({ email: 'nobody@example.com', password: 'x' }, '10.0.0.1');
    for (let i = 0; i < 5; i++) await expect(attempt()).rejects.toThrow(UnauthorizedException);
    await expect(attempt()).rejects.toMatchObject({ status: 429 });
    await expect(attempt()).rejects.toBeInstanceOf(HttpException);
  });

  it('refreshes an active session and rejects it after logout', async () => {
    const { auth } = createServices();
    await provision(auth, 'ops@example.com', RoleType.OPERATIONS);
    const { rawSessionToken } = await auth.adminLogin({
      email: 'ops@example.com',
      password: PASSWORD,
    });

    const refreshed = await auth.refreshSession(rawSessionToken);
    expect(refreshed.user.email).toBe('ops@example.com');
    expect(refreshed.accessToken).not.toBe('');

    await auth.logout(rawSessionToken);
    await expect(auth.refreshSession(rawSessionToken)).rejects.toThrow(UnauthorizedException);
    await expect(auth.refreshSession('forged')).rejects.toThrow(UnauthorizedException);
    await expect(auth.refreshSession(undefined)).rejects.toThrow(UnauthorizedException);
  });

  it('signs out other devices when the password changes', async () => {
    const { auth } = createServices();
    const user = await provision(auth, 'ops@example.com', RoleType.OPERATIONS);
    const credentials = { email: 'ops@example.com', password: PASSWORD };
    await auth.adminLogin(credentials);
    const current = await auth.adminLogin(credentials);
    const sessions = await auth.getUserSessions(user.id);
    const { sid } = new JwtService().decode(current.response.accessToken) as { sid: string };

    await auth.changePassword(user.id, PASSWORD, 'Changed-Pass1', 'Changed-Pass1', sid);

    const remaining = await auth.getUserSessions(user.id, sid);
    expect(sessions).toHaveLength(2);
    expect(remaining).toHaveLength(1);
    expect(remaining[0]).toMatchObject({ id: sid, isCurrent: true });
  });

  it('refuses the in-memory fallback in production', async () => {
    const { auth } = createServices({ nodeEnv: 'production' });
    await expect(auth.login({ email: 'a@example.com', password: 'x' })).rejects.toMatchObject({
      status: 503,
    });
  });

  it('prevents lower admin roles from managing administrators or themselves', async () => {
    const { auth, dashboard } = createServices();
    const superAdmin = await provision(auth, 'super@example.com', RoleType.SUPER_ADMIN);
    const operations = await provision(auth, 'ops@example.com', RoleType.OPERATIONS);
    const customer = await registerCustomer(auth, 'customer@example.com');

    await expect(dashboard.assertCanManageUser(operations, superAdmin.id)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(dashboard.assertCanManageUser(operations, operations.id)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(
      dashboard.assertCanManageUser(operations, customer.id),
    ).resolves.toBeUndefined();
    await expect(
      dashboard.assertCanManageUser(superAdmin, operations.id, RoleType.OPERATIONS),
    ).resolves.toBeUndefined();
    expect(customer.roles[0]?.approvalStatus).toBe(ApprovalStatus.APPROVED);
  });

  it('keeps submitted records private and listings behind review', async () => {
    const { dashboard } = createServices();
    const listing = await dashboard.addOwnerProduct(
      {
        name: 'Generator',
        category: 'Power',
        dailyRate: 100,
        securityDeposit: 0,
        minDurationDays: 1,
        maxDurationDays: 5,
        totalQuantity: 1,
        location: 'Pune',
      },
      'owner-a',
    );

    const ids = async (owner: string) => (await dashboard.getOwnerProducts(owner)).map((p) => p.id);
    expect(await ids('owner-a')).toContain(listing.id);
    expect(await ids('owner-b')).not.toContain(listing.id);
    await expect(
      dashboard.updateOwnerProductStatus(listing.id, 'ACTIVE' as never, 'owner-a'),
    ).rejects.toThrow('approved by an administrator');
  });
});
