import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ApprovalStatus, AuthUser, RoleType } from '@rental-platform/types';
import { PrismaService } from '../../database/prisma.service';
import { AuthService } from './auth.service';
import { EmailService } from './email.service';
import { RolesGuard } from './guards/roles.guard';
import { parseAvatarDataUrl } from './avatar';
import { AvatarDto } from './dto/avatar.dto';
import { RegistrationRole } from './dto/register.dto';

const PASSWORD = 'Original-Pass1';

// Smallest valid file headers for each accepted type
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const WEBP = Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WEBPVP8 ')]);
const dataUrl = (mime: string, bytes: Buffer) => `data:${mime};base64,${bytes.toString('base64')}`;

function createAuth() {
  const prisma = { isHealthy: jest.fn().mockResolvedValue(false) } as unknown as PrismaService;
  const config = new ConfigService({ nodeEnv: 'test' });
  const email = new EmailService(config);
  const tokens: string[] = [];
  jest.spyOn(email, 'sendVerificationEmail').mockImplementation(async (_to, _name, token) => {
    tokens.push(token);
    return true;
  });
  const notify = jest.spyOn(email, 'sendRoleStatusNotification').mockResolvedValue(true);
  const auth = new AuthService(
    prisma,
    new JwtService({ secret: 'test-secret', signOptions: { expiresIn: '15m' } }),
    config,
    email,
  );
  return { auth, tokens, notify };
}

async function registerAndVerify(role: RegistrationRole, avatar?: string) {
  const { auth, tokens, notify } = createAuth();
  const emailAddress = `${role.toLowerCase()}@example.com`;
  await auth.register({
    email: emailAddress,
    name: 'New Person',
    password: PASSWORD,
    confirmPassword: PASSWORD,
    phone: '+919876543210',
    role,
    termsAccepted: true,
    avatar,
  });
  await auth.verifyEmail(tokens[0]!);
  const id = auth.getAllUsers().find((u) => u.email === emailAddress)!.id;
  return { auth, notify, user: (await auth.getUserById(id)) as AuthUser };
}

function guardAllows(user: AuthUser, role: RoleType): boolean {
  const reflector = { getAllAndOverride: () => [role] } as unknown as Reflector;
  const context = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
  return new RolesGuard(reflector).canActivate(context);
}

describe('Account approval', () => {
  it('activates a customer as soon as the email is verified', async () => {
    const { user } = await registerAndVerify(RoleType.CUSTOMER);
    expect(user.roles[0]).toMatchObject({ name: RoleType.CUSTOMER, approvalStatus: ApprovalStatus.APPROVED });
    expect(guardAllows(user, RoleType.CUSTOMER)).toBe(true);
  });

  it.each<RegistrationRole>([RoleType.PRODUCT_OWNER, RoleType.PARTNER, RoleType.FREELANCER, RoleType.JOB_SEEKER])(
    'keeps a verified %s waiting for an administrator',
    async (role) => {
      const { auth, user, notify } = await registerAndVerify(role);
      expect(user.roles[0]).toMatchObject({ name: role, approvalStatus: ApprovalStatus.PENDING_REVIEW });
      expect(() => guardAllows(user, role)).toThrow(ForbiddenException);
      expect(() => guardAllows(user, role)).toThrow('pending administrative review');

      // An administrator approves: access opens and the user is told by email
      auth.updateUserRoleApprovalInMemory(user.id, role, ApprovalStatus.APPROVED);
      await auth.notifyRoleDecision(user.id, role, ApprovalStatus.APPROVED);
      const approved = (await auth.getUserById(user.id)) as AuthUser;
      expect(guardAllows(approved, role)).toBe(true);
      expect(notify).toHaveBeenCalledWith(user.email, user.name, expect.any(String), 'Approved');
    },
  );
});

describe('Profile picture', () => {
  it('is saved with the new account and reported through avatarVersion', async () => {
    const { auth, user } = await registerAndVerify(RoleType.PARTNER, dataUrl('image/jpeg', JPEG));
    expect(user.avatarVersion).toMatch(/^\d+$/);
    const stored = await auth.getAvatar(user.id);
    expect(stored).toMatchObject({ mimeType: 'image/jpeg' });
    expect(stored!.data.equals(JPEG)).toBe(true);
  });

  it('is optional', async () => {
    const { auth, user } = await registerAndVerify(RoleType.CUSTOMER);
    expect(user.avatarVersion).toBeUndefined();
    expect(await auth.getAvatar(user.id)).toBeNull();
  });

  it('can be replaced and removed later', async () => {
    const { auth, user } = await registerAndVerify(RoleType.CUSTOMER);
    const { avatarVersion } = await auth.setAvatar(user.id, dataUrl('image/png', PNG));
    expect(avatarVersion).toMatch(/^\d+$/);
    expect((await auth.getAvatar(user.id))!.mimeType).toBe('image/png');
    await auth.removeAvatar(user.id);
    expect(await auth.getAvatar(user.id)).toBeNull();
  });

  it.each([
    ['JPEG', 'image/jpeg', JPEG],
    ['PNG', 'image/png', PNG],
    ['WebP', 'image/webp', WEBP],
  ])('accepts a real %s file', (_label, mime, bytes) => {
    expect(parseAvatarDataUrl(dataUrl(mime, bytes)).mimeType).toBe(mime);
  });

  it('rejects files whose content does not match the claimed type', () => {
    expect(() => parseAvatarDataUrl(dataUrl('image/png', JPEG))).toThrow('not a valid image');
    expect(() => parseAvatarDataUrl(dataUrl('image/jpeg', Buffer.from('<svg onload=alert(1)>')))).toThrow(
      'not a valid image',
    );
  });

  it('rejects other types and oversized pictures', async () => {
    expect(() => parseAvatarDataUrl(dataUrl('image/svg+xml', Buffer.from('<svg/>')))).toThrow(
      'JPEG, PNG or WebP',
    );
    const huge = Buffer.concat([JPEG, Buffer.alloc(70_000)]);
    expect(() => parseAvatarDataUrl(dataUrl('image/jpeg', huge))).toThrow('smaller than');

    const errors = await validate(plainToInstance(AvatarDto, { avatar: dataUrl('image/jpeg', huge) }));
    expect(errors[0]?.constraints).toHaveProperty('maxLength');
  });

  it('does not create the account when the picture is invalid', async () => {
    const { auth } = createAuth();
    await expect(
      auth.register({
        email: 'bad@example.com',
        name: 'Bad Picture',
        password: PASSWORD,
        confirmPassword: PASSWORD,
        phone: '+919876543210',
        role: RoleType.CUSTOMER,
        termsAccepted: true,
        avatar: dataUrl('image/png', Buffer.from('not an image at all')),
      }),
    ).rejects.toMatchObject({ status: 400 });
    expect(auth.getAllUsers()).toHaveLength(0);
  });
});
