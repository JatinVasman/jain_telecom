import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { DashboardModule } from './dashboard.module';
import { PrismaService } from '../../database/prisma.service';
import {
  RoleType,
  AccountStatus,
  ApprovalStatus,
  ProductListingStatus,
  TechnicianTaskStatus,
  ReferralType,
} from '@rental-platform/types';

describe('DashboardService (Multi-Role Ecosystem)', () => {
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

  describe('Customer Dashboard', () => {
    it('should retrieve customer overview with active rentals and statistics', async () => {
      const overview = await service.getCustomerDashboard('customer-123');
      expect(overview).toBeDefined();
      expect(overview.totalRentals).toBeGreaterThanOrEqual(1);
      expect(overview.activeRentals).toBeGreaterThanOrEqual(1);
      expect(Array.isArray(overview.activeRentalsList)).toBe(true);
    });

    it('should support requesting rental extensions', async () => {
      const res = await service.requestRentalExtension('rent-101', 7);
      expect(res.success).toBe(true);
      expect(res.message).toContain('7 days');
    });

    it('should support reporting rental issues', async () => {
      const res = await service.reportRentalIssue('rent-101', 'Battery charging intermittent');
      expect(res.success).toBe(true);
      expect(res.message).toContain('Issue report received');
    });

    it('should manage customer delivery addresses', async () => {
      const newAddr = await service.addCustomerAddress('customer-123', {
        label: 'Studio Warehouse',
        street: 'Site 8, MIDC Industrial Area',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411026',
        type: 'OFFICE',
      });

      expect(newAddr.id).toBeDefined();
      const allAddresses = await service.getCustomerAddresses('customer-123');
      expect(allAddresses.some((a) => a.label === 'Studio Warehouse')).toBe(true);
    });
  });

  describe('Product Owner Dashboard', () => {
    it('should retrieve owner overview with inventory breakdown', async () => {
      const overview = await service.getOwnerDashboard();
      expect(overview).toBeDefined();
      expect(overview.totalListedProducts).toBeGreaterThanOrEqual(1);
      expect(overview.inventorySummary.totalQuantity).toBeGreaterThanOrEqual(1);
    });

    it('should allow owner to list a new product in PENDING_APPROVAL status', async () => {
      const product = await service.addOwnerProduct({
        name: '4K Production Monitor Rig',
        category: 'Camera Equipment',
        dailyRate: 1800,
        securityDeposit: 8000,
        minDurationDays: 1,
        maxDurationDays: 14,
        totalQuantity: 2,
        location: 'Pune Tech Zone',
      });

      expect(product.id).toBeDefined();
      expect(product.status).toBe(ProductListingStatus.PENDING_APPROVAL);
    });

    it('should allow owner to accept or decline rental requests', async () => {
      const updated = await service.updateRentalRequestStatus('req-201', 'ACCEPTED');
      expect(updated.status).toBe('ACCEPTED');
    });

    it('should retrieve accurate non-fabricated earnings structure', async () => {
      const earnings = await service.getOwnerEarnings();
      expect(earnings.grossRentalRevenue).toBeGreaterThan(0);
      expect(earnings.netEarnings).toBe(
        earnings.grossRentalRevenue - earnings.platformCommission,
      );
      expect(Array.isArray(earnings.payoutHistory)).toBe(true);
    });
  });

  describe('Commercial Partner Dashboard', () => {
    it('should retrieve partner metrics and allow submitting referral leads', async () => {
      const overview = await service.getPartnerDashboard();
      expect(overview.totalReferrals).toBeGreaterThanOrEqual(1);

      const newRef = await service.submitPartnerReferral({
        name: 'Apex Infrastructure Group',
        company: 'Apex Infra',
        contactEmail: 'procure@apexinfra.in',
        contactPhone: '+91 98111 22334',
        location: 'Pune',
        referralType: ReferralType.BUSINESS_LEAD,
        description: 'Requires backup diesel generators for 3 months',
      });

      expect(newRef.id).toBeDefined();
      expect(newRef.referenceId).toMatch(/^REF-/);
    });
  });

  describe('Field Technician Dashboard', () => {
    it('should retrieve assigned tasks and update status with notes', async () => {
      const overview = await service.getTechnicianDashboard();
      expect(overview.assignedTasks).toBeGreaterThanOrEqual(1);

      const updated = await service.updateTechnicianTaskStatus(
        'tsk-401',
        TechnicianTaskStatus.IN_PROGRESS,
        'Arrived at site, beginning installation',
      );

      expect(updated.status).toBe(TechnicianTaskStatus.IN_PROGRESS);
      expect(updated.serviceNotes).toContain('Arrived at site');
    });
  });

  describe('Job Seeker Dashboard', () => {
    it('should retrieve candidate applications and update resume profile', async () => {
      const overview = await service.getJobSeekerDashboard('user-seeker-1');
      expect(overview.totalApplications).toBeGreaterThanOrEqual(1);

      const updated = await service.updateResumeProfile('user-seeker-1', {
        headline: 'Senior Telecom Field Operations Lead',
        yearsOfExperience: 6,
        skills: ['EPABX', 'Fiber Splicing', 'CCTV Testing'],
      });

      expect(updated.yearsOfExperience).toBe(6);
      expect(updated.skills).toContain('Fiber Splicing');
    });
  });

  describe('Super Admin Operations', () => {
    it('should retrieve cross-platform metrics', async () => {
      const adminOverview = await service.getAdminDashboard();
      expect(adminOverview.totalUsers).toBeGreaterThanOrEqual(1);
      expect(adminOverview.systemHealth).toBe('OPERATIONAL');
    });

    it('should allow admin to approve owner product listing', async () => {
      const approved = await service.approveProductListing('op-003', true, 'Complies with safety standards');
      expect(approved.status).toBe(ProductListingStatus.ACTIVE);
    });

    it('should allow admin to update user account status', async () => {
      const success = await service.updateUserStatus('usr-cust-1', AccountStatus.SUSPENDED, 'admin@jainsolutions.com');
      expect(success).toBe(true);
    });

    it('should record audit trail for sensitive administrative operations', async () => {
      const logs = await service.getAllAuditLogs();
      expect(Array.isArray(logs)).toBe(true);
      expect(logs.length).toBeGreaterThanOrEqual(1);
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
    expect(await service.getCustomerRentals()).toEqual([]);
    expect(await service.getOwnerProducts()).toEqual([]);
    expect(await service.getPartnerReferrals()).toEqual([]);
    expect(await service.getTechnicianTasks()).toEqual([]);
    expect(await service.getJobApplications()).toEqual([]);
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
  it('exposes only the administrator API', () => {
    const controllers = Reflect.getMetadata('controllers', DashboardModule) as { name: string }[];
    expect(controllers.map((c) => c.name)).toEqual(['AdminDashboardController']);
  });
});
