import { Prisma } from '@prisma/client';
import {
  ProductListingStatus,
  ReferralStatus,
  ReferralType,
  TechnicianTaskStatus,
  TechnicianTaskType,
} from '@rental-platform/types';
import { PrismaService } from '../../database/prisma.service';
import { PortalService } from './portal.service';

const now = new Date('2026-12-02T06:00:00.000Z');

const listingRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'listing-1',
  ownerId: 'owner-a',
  name: 'Generator',
  category: 'Power',
  dailyRate: 1500,
  securityDeposit: 5000,
  minDurationDays: 1,
  maxDurationDays: 30,
  totalQuantity: 3,
  location: 'Pune',
  images: [],
  status: 'PENDING_APPROVAL',
  rejectionReason: null,
  reviewedBy: null,
  reviewedAt: null,
  createdAt: now,
  updatedAt: now,
  ...overrides,
});

const referralRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'ref-1',
  referenceCode: 'REF-ABC234',
  partnerId: 'partner-a',
  name: 'Nexus Infra',
  company: null,
  contactEmail: 'lead@example.com',
  contactPhone: '+919876543210',
  location: 'Mumbai',
  referralType: 'BUSINESS_LEAD',
  description: 'Needs 20 CCTV cameras',
  status: 'SUBMITTED',
  commissionAmount: 0,
  payoutStatus: 'UNPAID',
  adminNotes: null,
  createdAt: now,
  updatedAt: now,
  ...overrides,
});

const taskRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'task-1',
  referenceCode: 'TSK-XYZ789',
  technicianId: 'tech-a',
  taskType: 'INSTALLATION',
  priority: 'HIGH',
  customerName: 'Kavita',
  customerPhone: '+919845012345',
  customerAddress: 'Hadapsar, Pune',
  productName: 'EPABX',
  productSerial: null,
  scheduledAt: now,
  instructions: 'Install and test',
  status: 'ASSIGNED',
  serviceNotes: null,
  damageReported: false,
  damageNotes: null,
  beforeImages: [],
  afterImages: [],
  createdBy: 'admin@example.com',
  completedAt: null,
  createdAt: now,
  updatedAt: now,
  ...overrides,
});

function createPrisma(healthy = true) {
  return {
    isHealthy: jest.fn().mockResolvedValue(healthy),
    productListing: {
      findMany: jest.fn().mockResolvedValue([]),
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
      findUniqueOrThrow: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
    },
    partnerReferral: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
      aggregate: jest.fn().mockResolvedValue({ _sum: { commissionAmount: null } }),
    },
    technicianTask: {
      findMany: jest.fn().mockResolvedValue([]),
      findFirst: jest.fn().mockResolvedValue(null),
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn().mockResolvedValue(0),
    },
    jobSeekerProfile: {
      findUnique: jest.fn().mockResolvedValue(null),
      upsert: jest.fn(),
    },
    customerAddress: { findMany: jest.fn().mockResolvedValue([]) },
    user: { findMany: jest.fn().mockResolvedValue([]), findFirst: jest.fn().mockResolvedValue(null) },
    userRole: { findMany: jest.fn().mockResolvedValue([]), count: jest.fn().mockResolvedValue(0) },
    authAuditLog: { create: jest.fn().mockResolvedValue({}) },
    $transaction: jest.fn(),
  };
}

type FakePrisma = ReturnType<typeof createPrisma>;

const setup = (healthy = true) => {
  const prisma = createPrisma(healthy);
  return { prisma, service: new PortalService(prisma as unknown as PrismaService) };
};

const duplicateCode = () =>
  new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
    code: 'P2002',
    clientVersion: 'test',
  });

describe('PortalService', () => {
  describe('when the database is unavailable', () => {
    it('refuses to read or save portal data instead of keeping it in memory', async () => {
      const { service } = setup(false);
      const unavailable = { status: 503 };

      await expect(service.getOwnerProducts('owner-a')).rejects.toMatchObject(unavailable);
      await expect(service.getCustomerAddresses('customer-a')).rejects.toMatchObject(unavailable);
      await expect(service.getTechnicianTasks('tech-a')).rejects.toMatchObject(unavailable);
      await expect(
        service.submitPartnerReferral('partner-a', {
          name: 'Lead',
          contactEmail: 'lead@example.com',
          contactPhone: '+919876543210',
          location: 'Pune',
          referralType: ReferralType.CUSTOMER,
          description: 'Needs cameras',
        }),
      ).rejects.toMatchObject(unavailable);
      await expect(service.updateResumeProfile('seeker-a', { headline: 'x' })).rejects.toMatchObject(
        unavailable,
      );
      await expect(service.getAdminSummary()).rejects.toMatchObject(unavailable);
    });

    it('turns a failed query into a 503 rather than a server error', async () => {
      const { prisma, service } = setup();
      prisma.productListing.findMany.mockRejectedValue(new Error('connection reset'));
      await expect(service.getOwnerProducts('owner-a')).rejects.toMatchObject({ status: 503 });
    });
  });

  describe('features without a data source yet', () => {
    it('reports rentals, requests, earnings and applications as empty, not invented', async () => {
      const { service } = setup();
      expect(await service.getCustomerRentals()).toEqual([]);
      expect(await service.getOwnerRentalRequests()).toEqual([]);
      expect((await service.getOwnerEarnings()).payoutHistory).toEqual([]);
      expect(await service.getJobApplications()).toEqual([]);
      expect((await service.getCustomerDashboard('c')).recentActivity).toEqual([]);
      await expect(service.rentalNotFound()).rejects.toMatchObject({ status: 404 });
    });
  });

  describe('product owner listings', () => {
    it('only reads the signed-in owner’s listings', async () => {
      const { prisma, service } = setup();
      prisma.productListing.findMany.mockResolvedValue([listingRow()]);

      const products = await service.getOwnerProducts('owner-a');

      expect(prisma.productListing.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { ownerId: 'owner-a' } }),
      );
      expect(products[0]).toMatchObject({
        id: 'listing-1',
        status: ProductListingStatus.PENDING_APPROVAL,
        availableQuantity: 3,
        rentedQuantity: 0,
      });
    });

    it('saves new listings as pending review for the owner who submitted them', async () => {
      const { prisma, service } = setup();
      prisma.productListing.create.mockResolvedValue(listingRow());

      await service.addOwnerProduct('owner-a', {
        name: 'Generator',
        category: 'Power',
        dailyRate: 1500,
        securityDeposit: 5000,
        minDurationDays: 1,
        maxDurationDays: 30,
        totalQuantity: 3,
        location: 'Pune',
      });

      const { data } = prisma.productListing.create.mock.calls[0][0];
      expect(data.ownerId).toBe('owner-a');
      expect(data).not.toHaveProperty('status');
    });

    it('rejects a minimum rental period longer than the maximum', async () => {
      const { service } = setup();
      await expect(
        service.addOwnerProduct('owner-a', {
          name: 'Generator',
          category: 'Power',
          dailyRate: 1500,
          securityDeposit: 0,
          minDurationDays: 10,
          maxDurationDays: 5,
          totalQuantity: 1,
          location: 'Pune',
        }),
      ).rejects.toMatchObject({ status: 400 });
    });

    it('does not let owners touch other owners’ listings or skip review', async () => {
      const { prisma, service } = setup();

      await expect(
        service.updateOwnerProductStatus('owner-b', 'listing-1', ProductListingStatus.ACTIVE),
      ).rejects.toMatchObject({ status: 404 });
      expect(prisma.productListing.findFirst).toHaveBeenCalledWith({
        where: { id: 'listing-1', ownerId: 'owner-b' },
      });

      prisma.productListing.findFirst.mockResolvedValue(listingRow());
      await expect(
        service.updateOwnerProductStatus('owner-a', 'listing-1', ProductListingStatus.ACTIVE),
      ).rejects.toThrow('approved by an administrator');
      expect(prisma.productListing.update).not.toHaveBeenCalled();
    });

    it('lets owners pause an approved listing', async () => {
      const { prisma, service } = setup();
      prisma.productListing.findFirst.mockResolvedValue(listingRow({ status: 'ACTIVE' }));
      prisma.productListing.update.mockResolvedValue(listingRow({ status: 'INACTIVE' }));

      const result = await service.updateOwnerProductStatus(
        'owner-a',
        'listing-1',
        ProductListingStatus.INACTIVE,
      );
      expect(result.status).toBe(ProductListingStatus.INACTIVE);
    });
  });

  describe('admin listing review', () => {
    const owner = { name: 'Owner A', email: 'owner@example.com', phone: '+919876543210' };

    it('requires a reason to reject', async () => {
      const { prisma, service } = setup();
      await expect(service.reviewListing('listing-1', false, '  ', 'admin@x.com')).rejects.toMatchObject({
        status: 400,
      });
      expect(prisma.productListing.updateMany).not.toHaveBeenCalled();
    });

    it('approves, records who reviewed it and writes the activity log', async () => {
      const { prisma, service } = setup();
      prisma.productListing.updateMany.mockResolvedValue({ count: 1 });
      prisma.productListing.findUniqueOrThrow.mockResolvedValue(
        listingRow({ status: 'ACTIVE', reviewedBy: 'admin@x.com', owner }),
      );

      const result = await service.reviewListing('listing-1', true, undefined, 'admin@x.com');

      const { data } = prisma.productListing.updateMany.mock.calls[0][0];
      expect(data).toMatchObject({ status: 'ACTIVE', rejectionReason: null, reviewedBy: 'admin@x.com' });
      expect(result).toMatchObject({ status: ProductListingStatus.ACTIVE, ownerEmail: 'owner@example.com' });
      expect(prisma.authAuditLog.create.mock.calls[0][0].data.event).toBe('PRODUCT_LISTING_APPROVED');
    });

    it('returns 404 for an unknown listing', async () => {
      const { service } = setup();
      await expect(service.reviewListing('missing', true, undefined, 'admin@x.com')).rejects.toMatchObject({
        status: 404,
      });
    });
  });

  describe('partner referrals', () => {
    it('saves referrals under the partner with a reference code', async () => {
      const { prisma, service } = setup();
      prisma.partnerReferral.create.mockImplementation(({ data }) => Promise.resolve(referralRow(data)));

      const ref = await service.submitPartnerReferral('partner-a', {
        name: 'Nexus Infra',
        contactEmail: 'Lead@Example.com',
        contactPhone: '+919876543210',
        location: 'Mumbai',
        referralType: ReferralType.BUSINESS_LEAD,
        description: 'Needs 20 CCTV cameras',
      });

      const { data } = prisma.partnerReferral.create.mock.calls[0][0];
      expect(data.partnerId).toBe('partner-a');
      expect(data.contactEmail).toBe('lead@example.com');
      expect(ref.referenceId).toMatch(/^REF-[2-9A-HJ-NP-Z]{6}$/);
      expect(ref.status).toBe(ReferralStatus.SUBMITTED);
    });

    it('retries with a new code when a reference code is already taken', async () => {
      const { prisma, service } = setup();
      prisma.partnerReferral.create
        .mockRejectedValueOnce(duplicateCode())
        .mockImplementation(({ data }) => Promise.resolve(referralRow(data)));

      await service.submitPartnerReferral('partner-a', {
        name: 'Lead',
        contactEmail: 'lead@example.com',
        contactPhone: '+919876543210',
        location: 'Pune',
        referralType: ReferralType.CUSTOMER,
        description: 'Needs cameras',
      });
      expect(prisma.partnerReferral.create).toHaveBeenCalledTimes(2);
    });

    it('counts commission only for approved or converted referrals', async () => {
      const { prisma, service } = setup();
      prisma.partnerReferral.findMany.mockResolvedValue([
        referralRow({ id: '1', status: 'APPROVED', commissionAmount: 5000, payoutStatus: 'UNPAID' }),
        referralRow({ id: '2', status: 'CONVERTED', commissionAmount: 3000, payoutStatus: 'PAID' }),
        referralRow({ id: '3', status: 'REJECTED', commissionAmount: 9000 }),
        referralRow({ id: '4', status: 'SUBMITTED', commissionAmount: 0 }),
      ]);

      const overview = await service.getPartnerDashboard('partner-a');

      expect(prisma.partnerReferral.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { partnerId: 'partner-a' } }),
      );
      expect(overview).toMatchObject({
        totalReferrals: 4,
        newReferrals: 1,
        totalCommissionEarned: 8000,
        pendingCommission: 5000,
        paidCommission: 3000,
      });
    });

    it('blocks payouts on referrals that are not approved or have no commission', async () => {
      const { prisma, service } = setup();
      prisma.partnerReferral.findUnique.mockResolvedValue(referralRow({ status: 'SUBMITTED' }));
      await expect(
        service.updateReferral('ref-1', { payoutStatus: 'PAID' }, 'admin@x.com'),
      ).rejects.toThrow('Only approved or converted');

      prisma.partnerReferral.findUnique.mockResolvedValue(referralRow({ status: 'APPROVED' }));
      await expect(
        service.updateReferral('ref-1', { payoutStatus: 'PAID' }, 'admin@x.com'),
      ).rejects.toThrow('Set the commission amount');
      expect(prisma.partnerReferral.update).not.toHaveBeenCalled();
    });

    it('lets an administrator approve a referral and set its commission', async () => {
      const { prisma, service } = setup();
      prisma.partnerReferral.findUnique.mockResolvedValue(referralRow());
      prisma.partnerReferral.update.mockImplementation(({ data }) =>
        Promise.resolve({
          ...referralRow(data),
          partner: { name: 'Partner A', email: 'partner@example.com' },
        }),
      );

      const result = await service.updateReferral(
        'ref-1',
        { status: ReferralStatus.APPROVED, commissionAmount: 4500 },
        'admin@x.com',
      );
      expect(result).toMatchObject({ approvalStatus: 'APPROVED', commissionAmount: 4500 });
      expect(prisma.authAuditLog.create).toHaveBeenCalled();
    });
  });

  describe('field technician tasks', () => {
    const taskDto = {
      taskType: TechnicianTaskType.INSTALLATION,
      priority: 'HIGH' as const,
      customerName: 'Kavita',
      customerPhone: '+919845012345',
      customerAddress: 'Hadapsar, Pune',
      productName: 'EPABX',
      scheduledAt: now.toISOString(),
      instructions: 'Install and test',
    };

    it('only shows technicians their own tasks', async () => {
      const { prisma, service } = setup();
      await service.getTechnicianTasks('tech-a');
      expect(prisma.technicianTask.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { technicianId: 'tech-a' } }),
      );
    });

    it('does not let a technician update someone else’s task', async () => {
      const { prisma, service } = setup();
      await expect(
        service.updateTechnicianTaskStatus('tech-b', 'task-1', {
          status: TechnicianTaskStatus.IN_PROGRESS,
        }),
      ).rejects.toMatchObject({ status: 404 });
      expect(prisma.technicianTask.findFirst.mock.calls[0][0].where.technicianId).toBe('tech-b');
    });

    it('records when a task is completed and refuses changes to cancelled tasks', async () => {
      const { prisma, service } = setup();
      prisma.technicianTask.findFirst.mockResolvedValue(taskRow());
      prisma.technicianTask.update.mockImplementation(({ data }) =>
        Promise.resolve(taskRow({ ...data })),
      );

      await service.updateTechnicianTaskStatus('tech-a', 'task-1', {
        status: TechnicianTaskStatus.COMPLETED,
        serviceNotes: 'Done',
      });
      expect(prisma.technicianTask.update.mock.calls[0][0].data.completedAt).toBeInstanceOf(Date);

      prisma.technicianTask.findFirst.mockResolvedValue(taskRow({ status: 'CANCELLED' }));
      await expect(
        service.updateTechnicianTaskStatus('tech-a', 'task-1', {
          status: TechnicianTaskStatus.IN_PROGRESS,
        }),
      ).rejects.toThrow('cancelled');
    });

    it('limits proof photos per task', async () => {
      const { prisma, service } = setup();
      prisma.technicianTask.findFirst.mockResolvedValue(
        taskRow({ beforeImages: Array.from({ length: 10 }, (_, i) => `https://x/${i}.jpg`) }),
      );
      await expect(
        service.uploadTaskProof('tech-a', 'task-1', 'before', 'https://x/11.jpg'),
      ).rejects.toMatchObject({ status: 400 });
    });

    it('only assigns tasks to active, approved technicians', async () => {
      const { prisma, service } = setup();
      await expect(
        service.createTask({ ...taskDto, technicianId: 'customer-1' }, 'admin@x.com'),
      ).rejects.toThrow('approved field technicians');
      expect(prisma.technicianTask.create).not.toHaveBeenCalled();

      prisma.user.findFirst.mockResolvedValue({ id: 'tech-a' });
      prisma.technicianTask.create.mockImplementation(({ data }) =>
        Promise.resolve({
          ...taskRow(data),
          technician: { name: 'Tech A', email: 'tech@example.com' },
        }),
      );
      const task = await service.createTask({ ...taskDto, technicianId: 'tech-a' }, 'admin@x.com');
      expect(task).toMatchObject({ technicianEmail: 'tech@example.com', status: TechnicianTaskStatus.ASSIGNED });
      expect(task.taskId).toMatch(/^TSK-/);
    });

    it('restarts a task when it is handed to another technician', async () => {
      const { prisma, service } = setup();
      prisma.technicianTask.findUnique.mockResolvedValue(taskRow({ status: 'IN_PROGRESS' }));
      prisma.user.findFirst.mockResolvedValue({ id: 'tech-b' });
      prisma.technicianTask.update.mockImplementation(({ data }) =>
        Promise.resolve({ ...taskRow(data), technician: { name: 'Tech B', email: 'b@example.com' } }),
      );

      await service.updateTask('task-1', { technicianId: 'tech-b' }, 'admin@x.com');
      expect(prisma.technicianTask.update.mock.calls[0][0].data).toMatchObject({
        technicianId: 'tech-b',
        status: 'ASSIGNED',
      });
    });

    it('does not change completed tasks', async () => {
      const { prisma, service } = setup();
      prisma.technicianTask.findUnique.mockResolvedValue(taskRow({ status: 'COMPLETED' }));
      await expect(
        service.updateTask('task-1', { status: TechnicianTaskStatus.CANCELLED }, 'admin@x.com'),
      ).rejects.toThrow('completed task');
    });

    it('counts today’s tasks using Indian time', async () => {
      const { prisma, service } = setup();
      jest.useFakeTimers().setSystemTime(new Date('2026-12-02T20:00:00.000Z')); // 01:30 IST on 3 Dec
      try {
        prisma.technicianTask.findMany.mockResolvedValue([
          taskRow({ id: 'a', scheduledAt: new Date('2026-12-03T04:30:00.000Z') }), // 10:00 IST 3 Dec
          taskRow({ id: 'b', scheduledAt: new Date('2026-12-02T10:00:00.000Z') }), // 2 Dec
          taskRow({ id: 'c', scheduledAt: new Date('2026-12-05T04:30:00.000Z') }), // later
        ]);
        const overview = await service.getTechnicianDashboard('tech-a');
        expect(overview.todayTasks).toBe(1);
        expect(overview.upcomingAssignments).toBe(1);
      } finally {
        jest.useRealTimers();
      }
    });
  });

  describe('job seeker profile', () => {
    it('saves the profile for the signed-in job seeker, removing duplicate skills', async () => {
      const { prisma, service } = setup();
      prisma.jobSeekerProfile.upsert.mockImplementation(({ create }) =>
        Promise.resolve({ ...create, id: 'p1', createdAt: now, updatedAt: now }),
      );

      const profile = await service.updateResumeProfile('seeker-a', {
        headline: 'Fiber technician',
        yearsOfExperience: 4,
        skills: ['OTDR', ' OTDR ', 'Splicing', ''],
      });

      const args = prisma.jobSeekerProfile.upsert.mock.calls[0][0];
      expect(args.where).toEqual({ userId: 'seeker-a' });
      expect(profile.skills).toEqual(['OTDR', 'Splicing']);
    });

    it('shows an empty profile instead of a made-up one', async () => {
      const { service } = setup();
      const overview = await service.getJobSeekerDashboard('seeker-a');
      expect(overview.resumeProfile).toEqual({ skills: [] });
    });
  });

  describe('customer addresses', () => {
    it('makes the first address the default', async () => {
      const { prisma, service } = setup();
      const tx = {
        customerAddress: {
          count: jest.fn().mockResolvedValue(0),
          updateMany: jest.fn(),
          create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'a1', ...data })),
        },
      };
      (prisma as FakePrisma).$transaction.mockImplementation((fn: (t: typeof tx) => unknown) => fn(tx));

      const address = await service.addCustomerAddress('customer-a', {
        street: '24 MG Road',
        city: 'Pune',
      });
      expect(address.isDefault).toBe(true);
      expect(tx.customerAddress.updateMany).not.toHaveBeenCalled();
      expect(tx.customerAddress.create.mock.calls[0][0].data.userId).toBe('customer-a');
    });
  });
});
