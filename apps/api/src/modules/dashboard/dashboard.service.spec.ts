import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { DashboardModule } from './dashboard.module';
import { PrismaService } from '../../database/prisma.service';
import { RoleType, AccountStatus, ApprovalStatus } from '@rental-platform/types';

describe('DashboardService (administrator accounts)', () => {
  let service: DashboardService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: PrismaService,
          useValue: {
            isHealthy: jest.fn().mockResolvedValue(false), // Test resilient in-memory mode
            user: { findMany: jest.fn(), update: jest.fn() },
            role: { findUnique: jest.fn() },
            userRole: { update: jest.fn() },
            authAuditLog: { findMany: jest.fn() },
          },
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
  });

  describe('Super Admin Operations', () => {
    it('should retrieve cross-platform metrics', async () => {
      const adminOverview = await service.getAdminDashboard();
      expect(adminOverview.totalUsers).toBeGreaterThanOrEqual(1);
      expect(adminOverview.systemHealth).toBe('OPERATIONAL');
    });

    it('should allow admin to update user account status', async () => {
      const success = await service.updateUserStatus('usr-cust-1', AccountStatus.SUSPENDED, 'admin@jaintelecom.com');
      expect(success).toBe(true);
    });

    it('should record audit trail for sensitive administrative operations', async () => {
      expect(await service.getAllAuditLogs()).toEqual([]);
      await service.updateUserStatus('usr-cust-1', AccountStatus.SUSPENDED, 'admin@jaintelecom.com');
      const logs = await service.getAllAuditLogs();
      expect(logs).toHaveLength(1);
      expect(logs[0]).toMatchObject({ event: 'USER_STATUS_CHANGE', userEmail: 'admin@jaintelecom.com' });
    });
  });
});

describe('DashboardService in production', () => {
  const originalEnv = process.env.NODE_ENV;
  beforeEach(() => {
    process.env.NODE_ENV = 'production';
  });
  afterEach(() => {
    process.env.NODE_ENV = originalEnv;
  });

  const createService = (healthy: boolean) =>
    new DashboardService({
      isHealthy: jest.fn().mockResolvedValue(healthy),
      user: { findMany: jest.fn().mockResolvedValue([]), update: jest.fn() },
      role: { findUnique: jest.fn().mockResolvedValue(null) },
      userRole: { update: jest.fn() },
      authAuditLog: { findMany: jest.fn().mockResolvedValue([]), create: jest.fn() },
    } as unknown as PrismaService);

  it('contains no sample records', async () => {
    const service = createService(true);
    expect(await service.getAllUsers()).toEqual([]);
    expect(await service.getAllAuditLogs()).toEqual([]);
  });

  it('fails instead of reporting success while the database is down', async () => {
    const service = createService(false);
    const unavailable = { status: 503 };
    await expect(service.getAllUsers()).rejects.toMatchObject(unavailable);
    await expect(service.getAllAuditLogs()).rejects.toMatchObject(unavailable);
    await expect(
      service.updateUserStatus('u1', AccountStatus.SUSPENDED, 'a@example.com'),
    ).rejects.toMatchObject(unavailable);
    await expect(
      service.approveOrRejectUserRole('u1', RoleType.PARTNER, ApprovalStatus.APPROVED, 'a@example.com'),
    ).rejects.toMatchObject(unavailable);
  });

  it('does not report success when the role to approve does not exist', async () => {
    await expect(
      createService(true).approveOrRejectUserRole(
        'u1',
        RoleType.PARTNER,
        ApprovalStatus.APPROVED,
        'a@example.com',
      ),
    ).rejects.toMatchObject({ status: 404 });
  });
});

describe('DashboardModule', () => {
  it('exposes the five user portals and the administrator API', () => {
    const controllers = Reflect.getMetadata('controllers', DashboardModule) as { name: string }[];
    expect(controllers.map((c) => c.name)).toEqual([
      'CustomerDashboardController',
      'OwnerDashboardController',
      'PartnerDashboardController',
      'TechnicianDashboardController',
      'JobSeekerDashboardController',
      'AdminDashboardController',
      'AdminPortalController',
    ]);
  });
});
