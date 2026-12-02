import {
  BadRequestException,
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  JobSeekerProfile,
  PartnerReferral,
  Prisma,
  ProductListing,
  TechnicianTask,
  User,
} from '@prisma/client';
import { randomInt } from 'crypto';
import {
  AdminJobSeekerItem,
  AdminListingItem,
  AdminPortalSummary,
  AdminReferralItem,
  AdminTaskItem,
  AdminTechnicianOption,
  ApprovalStatus,
  CustomerAddress,
  CustomerDashboardOverview,
  CustomerRentalItem,
  JobApplicationItem,
  JobSeekerDashboardOverview,
  JobSeekerResumeProfile,
  OwnerDashboardOverview,
  OwnerEarningsSummary,
  OwnerProductItem,
  OwnerRentalRequest,
  PartnerDashboardOverview,
  PartnerReferralItem,
  ProductListingStatus,
  ReferralStatus,
  ReferralType,
  TechnicianDashboardOverview,
  TechnicianTaskItem,
  TechnicianTaskStatus,
  TechnicianTaskType,
} from '@rental-platform/types';
import { PrismaService } from '../../database/prisma.service';
import {
  AddAddressDto,
  AddOwnerProductDto,
  CreateTaskDto,
  SubmitReferralDto,
  UpdateReferralDto,
  UpdateResumeDto,
  UpdateTaskDto,
  UpdateTaskStatusDto,
} from './dto/dashboard.dto';

// No look-alike characters (0/O, 1/I/L), so codes are easy to read out over the phone
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const MAX_PROOF_IMAGES = 10;
const ADMIN_LIST_LIMIT = 500;
const IST_OFFSET_MS = 330 * 60 * 1000;

const CLOSED_TASK_STATUSES = ['COMPLETED', 'CANCELLED'] as const;
const OPEN_REFERRAL_STATUSES = ['SUBMITTED', 'UNDER_REVIEW', 'CONTACTED'] as const;
const EARNING_REFERRAL_STATUSES: string[] = ['APPROVED', 'CONVERTED'];

type ListingWithOwner = ProductListing & { owner: User };
type ReferralWithPartner = PartnerReferral & { partner: User };
type TaskWithTechnician = TechnicianTask & { technician: User | null };

/**
 * Everything customers, product owners, partners, technicians and job seekers submit from their
 * portals, and the administrator tools that work on it. All of it lives in PostgreSQL: when the
 * database cannot be reached the request fails instead of keeping data that a restart would lose.
 *
 * Rentals, rental requests, earnings and job applications have no source yet (there is no
 * checkout and there are no job listings), so they are reported as empty rather than invented.
 */
@Injectable()
export class PortalService {
  private readonly logger = new Logger(PortalService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ===========================================================================
  // Customer
  // ===========================================================================

  async getCustomerDashboard(_userId: string): Promise<CustomerDashboardOverview> {
    return {
      totalRentals: 0,
      activeRentals: 0,
      pendingRequests: 0,
      completedRentals: 0,
      upcomingReturns: 0,
      savedProductsCount: 0,
      recentActivity: [],
      activeRentalsList: [],
    };
  }

  async getCustomerRentals(): Promise<CustomerRentalItem[]> {
    return [];
  }

  async rentalNotFound(): Promise<never> {
    throw new NotFoundException('Rental record not found');
  }

  async getCustomerAddresses(userId: string): Promise<CustomerAddress[]> {
    await this.requireDatabase();
    const rows = await this.run('list addresses', () =>
      this.prisma.customerAddress.findMany({
        where: { userId },
        orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
      }),
    );
    return rows.map((a) => ({
      id: a.id,
      type: a.type,
      label: a.label,
      street: a.street,
      city: a.city,
      state: a.state ?? '',
      postalCode: a.postalCode ?? '',
      country: a.country,
      isDefault: a.isDefault,
    }));
  }

  async addCustomerAddress(userId: string, dto: AddAddressDto): Promise<CustomerAddress> {
    await this.requireDatabase();
    const created = await this.run('add address', () =>
      this.prisma.$transaction(async (tx) => {
        // The first address is the default; a new default replaces the old one
        const existing = await tx.customerAddress.count({ where: { userId } });
        const isDefault = existing === 0 || !!dto.isDefault;
        if (isDefault && existing > 0) {
          await tx.customerAddress.updateMany({ where: { userId }, data: { isDefault: false } });
        }
        return tx.customerAddress.create({
          data: {
            userId,
            type: dto.type ?? 'HOME',
            label: dto.label || 'Address',
            street: dto.street,
            city: dto.city,
            state: dto.state || null,
            postalCode: dto.postalCode || null,
            country: dto.country || 'India',
            isDefault,
          },
        });
      }),
    );
    return {
      id: created.id,
      type: created.type,
      label: created.label,
      street: created.street,
      city: created.city,
      state: created.state ?? '',
      postalCode: created.postalCode ?? '',
      country: created.country,
      isDefault: created.isDefault,
    };
  }

  // ===========================================================================
  // Product owner
  // ===========================================================================

  async getOwnerDashboard(userId: string): Promise<OwnerDashboardOverview> {
    const products = await this.getOwnerProducts(userId);
    const totalQuantity = products.reduce((sum, p) => sum + p.totalQuantity, 0);
    return {
      totalListedProducts: products.length,
      activeListings: products.filter((p) => p.status === ProductListingStatus.ACTIVE).length,
      pendingApproval: products.filter((p) => p.status === ProductListingStatus.PENDING_APPROVAL)
        .length,
      activeRentals: 0,
      newRentalRequests: 0,
      totalRentalRevenue: 0,
      pendingPayouts: 0,
      inventorySummary: {
        totalQuantity,
        availableQuantity: totalQuantity,
        rentedQuantity: 0,
        reservedQuantity: 0,
        unavailableQuantity: 0,
      },
      recentRequests: [],
    };
  }

  async getOwnerProducts(userId: string): Promise<OwnerProductItem[]> {
    await this.requireDatabase();
    const rows = await this.run('list listings', () =>
      this.prisma.productListing.findMany({ where: { ownerId: userId }, orderBy: { createdAt: 'desc' } }),
    );
    return rows.map((row) => this.toProductItem(row));
  }

  async addOwnerProduct(userId: string, dto: AddOwnerProductDto): Promise<OwnerProductItem> {
    if (dto.minDurationDays > dto.maxDurationDays) {
      throw new BadRequestException('Minimum rental period cannot be longer than the maximum.');
    }
    await this.requireDatabase();
    const row = await this.run('create listing', () =>
      this.prisma.productListing.create({
        data: {
          ownerId: userId,
          name: dto.name,
          category: dto.category,
          dailyRate: dto.dailyRate,
          securityDeposit: dto.securityDeposit,
          minDurationDays: dto.minDurationDays,
          maxDurationDays: dto.maxDurationDays,
          totalQuantity: dto.totalQuantity,
          location: dto.location,
          images: dto.images ?? [],
        },
      }),
    );
    return this.toProductItem(row);
  }

  /** Owners may pause or resume a listing an administrator has already approved */
  async updateOwnerProductStatus(
    userId: string,
    listingId: string,
    status: ProductListingStatus.ACTIVE | ProductListingStatus.INACTIVE,
  ): Promise<OwnerProductItem> {
    await this.requireDatabase();
    const listing = await this.run('find listing', () =>
      this.prisma.productListing.findFirst({ where: { id: listingId, ownerId: userId } }),
    );
    if (!listing) throw new NotFoundException('Product not found');
    if (listing.status !== 'ACTIVE' && listing.status !== 'INACTIVE') {
      throw new BadRequestException('This listing must be approved by an administrator first.');
    }
    const row = await this.run('update listing', () =>
      this.prisma.productListing.update({ where: { id: listing.id }, data: { status } }),
    );
    return this.toProductItem(row);
  }

  async getOwnerRentalRequests(): Promise<OwnerRentalRequest[]> {
    return [];
  }

  async rentalRequestNotFound(): Promise<never> {
    throw new NotFoundException('Rental request not found');
  }

  async getOwnerEarnings(): Promise<OwnerEarningsSummary> {
    return {
      grossRentalRevenue: 0,
      platformCommission: 0,
      netEarnings: 0,
      pendingPayouts: 0,
      completedPayouts: 0,
      payoutHistory: [],
    };
  }

  // ===========================================================================
  // Commercial partner
  // ===========================================================================

  async getPartnerDashboard(userId: string): Promise<PartnerDashboardOverview> {
    const referrals = await this.getPartnerReferrals(userId);
    const count = (status: ReferralStatus) => referrals.filter((r) => r.status === status).length;
    const earning = referrals.filter((r) => EARNING_REFERRAL_STATUSES.includes(r.status));
    const sum = (list: PartnerReferralItem[]) => list.reduce((t, r) => t + r.commissionAmount, 0);

    return {
      totalReferrals: referrals.length,
      newReferrals: count(ReferralStatus.SUBMITTED) + count(ReferralStatus.UNDER_REVIEW),
      approvedReferrals: count(ReferralStatus.APPROVED),
      convertedReferrals: count(ReferralStatus.CONVERTED),
      rejectedReferrals: count(ReferralStatus.REJECTED),
      totalCommissionEarned: sum(earning),
      pendingCommission: sum(earning.filter((r) => r.payoutStatus !== 'PAID')),
      paidCommission: sum(earning.filter((r) => r.payoutStatus === 'PAID')),
      recentReferrals: referrals,
    };
  }

  async getPartnerReferrals(userId: string): Promise<PartnerReferralItem[]> {
    await this.requireDatabase();
    const rows = await this.run('list referrals', () =>
      this.prisma.partnerReferral.findMany({
        where: { partnerId: userId },
        orderBy: { createdAt: 'desc' },
      }),
    );
    return rows.map((row) => this.toReferralItem(row));
  }

  async submitPartnerReferral(userId: string, dto: SubmitReferralDto): Promise<PartnerReferralItem> {
    await this.requireDatabase();
    const row = await this.createWithReference('REF', (referenceCode) =>
      this.prisma.partnerReferral.create({
        data: {
          referenceCode,
          partnerId: userId,
          name: dto.name,
          company: dto.company || null,
          contactEmail: dto.contactEmail.toLowerCase(),
          contactPhone: dto.contactPhone,
          location: dto.location,
          referralType: dto.referralType,
          description: dto.description,
        },
      }),
    );
    return this.toReferralItem(row);
  }

  // ===========================================================================
  // Field technician
  // ===========================================================================

  async getTechnicianDashboard(userId: string): Promise<TechnicianDashboardOverview> {
    const tasks = await this.getTechnicianTasks(userId);
    const open = tasks.filter(
      (t) => !(CLOSED_TASK_STATUSES as readonly string[]).includes(t.status),
    );
    const { start, end } = this.istDayBounds();
    const isToday = (t: TechnicianTaskItem) => {
      const at = new Date(t.scheduledAt).getTime();
      return at >= start && at < end;
    };

    return {
      assignedTasks: tasks.length,
      pendingTasks: tasks.filter((t) => t.status === TechnicianTaskStatus.ASSIGNED).length,
      todayTasks: open.filter(isToday).length,
      completedTasks: tasks.filter((t) => t.status === TechnicianTaskStatus.COMPLETED).length,
      upcomingAssignments: open.filter((t) => new Date(t.scheduledAt).getTime() >= end).length,
      serviceIssues: tasks.filter((t) => t.damageReported).length,
      tasksList: tasks,
    };
  }

  async getTechnicianTasks(userId: string): Promise<TechnicianTaskItem[]> {
    await this.requireDatabase();
    const rows = await this.run('list tasks', () =>
      this.prisma.technicianTask.findMany({
        where: { technicianId: userId },
        orderBy: { scheduledAt: 'asc' },
      }),
    );
    return rows.map((row) => this.toTaskItem(row));
  }

  async updateTechnicianTaskStatus(
    userId: string,
    taskId: string,
    dto: UpdateTaskStatusDto,
  ): Promise<TechnicianTaskItem> {
    const task = await this.findOwnTask(userId, taskId);
    if (task.status === 'CANCELLED') {
      throw new BadRequestException('This task has been cancelled by the operations team.');
    }
    const row = await this.run('update task', () =>
      this.prisma.technicianTask.update({
        where: { id: task.id },
        data: {
          status: dto.status,
          completedAt: dto.status === 'COMPLETED' ? (task.completedAt ?? new Date()) : null,
          ...(dto.serviceNotes !== undefined && { serviceNotes: dto.serviceNotes || null }),
          ...(dto.damageReported !== undefined && { damageReported: dto.damageReported }),
          ...(dto.damageNotes !== undefined && { damageNotes: dto.damageNotes || null }),
        },
      }),
    );
    return this.toTaskItem(row);
  }

  async uploadTaskProof(
    userId: string,
    taskId: string,
    type: 'before' | 'after',
    imageUrl: string,
  ): Promise<TechnicianTaskItem> {
    const task = await this.findOwnTask(userId, taskId);
    const current = type === 'before' ? task.beforeImages : task.afterImages;
    if (current.length >= MAX_PROOF_IMAGES) {
      throw new BadRequestException(`A task can hold at most ${MAX_PROOF_IMAGES} photos of each kind.`);
    }
    const field = type === 'before' ? 'beforeImages' : 'afterImages';
    const row = await this.run('add task photo', () =>
      this.prisma.technicianTask.update({
        where: { id: task.id },
        data: { [field]: { push: imageUrl } },
      }),
    );
    return this.toTaskItem(row);
  }

  private async findOwnTask(userId: string, taskId: string): Promise<TechnicianTask> {
    await this.requireDatabase();
    const task = await this.run('find task', () =>
      this.prisma.technicianTask.findFirst({
        where: { technicianId: userId, OR: [{ id: taskId }, { referenceCode: taskId }] },
      }),
    );
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  // ===========================================================================
  // Job seeker
  // ===========================================================================

  async getJobSeekerDashboard(userId: string): Promise<JobSeekerDashboardOverview> {
    await this.requireDatabase();
    const profile = await this.run('load profile', () =>
      this.prisma.jobSeekerProfile.findUnique({ where: { userId } }),
    );
    return {
      totalApplications: 0,
      applicationsUnderReview: 0,
      shortlistedApplications: 0,
      interviewInvitations: 0,
      rejectedApplications: 0,
      resumeProfile: profile ? this.toResumeProfile(profile) : { skills: [] },
      applicationsList: [],
    };
  }

  async getJobApplications(): Promise<JobApplicationItem[]> {
    return [];
  }

  async updateResumeProfile(userId: string, dto: UpdateResumeDto): Promise<JobSeekerResumeProfile> {
    await this.requireDatabase();
    const data = {
      ...(dto.headline !== undefined && { headline: dto.headline.trim() || null }),
      ...(dto.yearsOfExperience !== undefined && { yearsOfExperience: dto.yearsOfExperience }),
      ...(dto.skills !== undefined && {
        skills: [...new Set(dto.skills.map((s) => s.trim()).filter(Boolean))],
      }),
      ...(dto.resumeFilename !== undefined && { resumeFilename: dto.resumeFilename.trim() || null }),
      ...(dto.resumeFileUrl !== undefined && { resumeFileUrl: dto.resumeFileUrl || null }),
      ...(dto.portfolioUrl !== undefined && { portfolioUrl: dto.portfolioUrl || null }),
    };
    const row = await this.run('save profile', () =>
      this.prisma.jobSeekerProfile.upsert({
        where: { userId },
        create: { userId, skills: [], ...data },
        update: data,
      }),
    );
    return this.toResumeProfile(row);
  }

  // ===========================================================================
  // Administrator
  // ===========================================================================

  async getAdminSummary(): Promise<AdminPortalSummary> {
    await this.requireDatabase();
    const [pendingListings, activeListings, openReferrals, unpaid, openTasks, unassignedTasks, jobSeekers] =
      await this.run('load portal summary', () =>
        Promise.all([
          this.prisma.productListing.count({ where: { status: 'PENDING_APPROVAL' } }),
          this.prisma.productListing.count({ where: { status: 'ACTIVE' } }),
          this.prisma.partnerReferral.count({ where: { status: { in: [...OPEN_REFERRAL_STATUSES] } } }),
          this.prisma.partnerReferral.aggregate({
            _sum: { commissionAmount: true },
            where: { status: { in: ['APPROVED', 'CONVERTED'] }, payoutStatus: { not: 'PAID' } },
          }),
          this.prisma.technicianTask.count({ where: { status: { notIn: [...CLOSED_TASK_STATUSES] } } }),
          this.prisma.technicianTask.count({
            where: { technicianId: null, status: { notIn: [...CLOSED_TASK_STATUSES] } },
          }),
          this.prisma.userRole.count({ where: { role: { name: 'JOB_SEEKER' } } }),
        ]),
      );
    return {
      pendingListings,
      activeListings,
      openReferrals,
      unpaidCommission: unpaid._sum.commissionAmount ?? 0,
      openTasks,
      unassignedTasks,
      jobSeekers,
    };
  }

  // ── Product listings ──

  async listAllListings(): Promise<AdminListingItem[]> {
    await this.requireDatabase();
    const rows = await this.run('list all listings', () =>
      this.prisma.productListing.findMany({
        include: { owner: true },
        orderBy: { createdAt: 'desc' },
        take: ADMIN_LIST_LIMIT,
      }),
    );
    return rows.map((row) => this.toAdminListing(row));
  }

  async reviewListing(
    listingId: string,
    approved: boolean,
    reason: string | undefined,
    adminEmail: string,
  ): Promise<AdminListingItem> {
    if (!approved && !reason?.trim()) {
      throw new BadRequestException('Please give the owner a reason for rejecting the listing.');
    }
    await this.requireDatabase();
    const row = await this.run('review listing', async () => {
      const { count } = await this.prisma.productListing.updateMany({
        where: { id: listingId },
        data: {
          status: approved ? 'ACTIVE' : 'REJECTED',
          rejectionReason: approved ? null : reason!.trim(),
          reviewedBy: adminEmail,
          reviewedAt: new Date(),
        },
      });
      if (count === 0) return null;
      return this.prisma.productListing.findUniqueOrThrow({
        where: { id: listingId },
        include: { owner: true },
      });
    });
    if (!row) throw new NotFoundException('Product listing not found');

    await this.audit(approved ? 'PRODUCT_LISTING_APPROVED' : 'PRODUCT_LISTING_REJECTED', adminEmail, {
      listingId,
      name: row.name,
      owner: row.owner.email,
      reason: approved ? undefined : reason,
    });
    return this.toAdminListing(row);
  }

  // ── Partner referrals ──

  async listAllReferrals(): Promise<AdminReferralItem[]> {
    await this.requireDatabase();
    const rows = await this.run('list all referrals', () =>
      this.prisma.partnerReferral.findMany({
        include: { partner: true },
        orderBy: { createdAt: 'desc' },
        take: ADMIN_LIST_LIMIT,
      }),
    );
    return rows.map((row) => this.toAdminReferral(row));
  }

  async updateReferral(
    referralId: string,
    dto: UpdateReferralDto,
    adminEmail: string,
  ): Promise<AdminReferralItem> {
    await this.requireDatabase();
    const current = await this.run('find referral', () =>
      this.prisma.partnerReferral.findUnique({ where: { id: referralId } }),
    );
    if (!current) throw new NotFoundException('Referral not found');

    const status = dto.status ?? current.status;
    const payoutStatus = dto.payoutStatus ?? current.payoutStatus;
    const earns = EARNING_REFERRAL_STATUSES.includes(status);
    if (payoutStatus !== 'UNPAID' && !earns) {
      throw new BadRequestException(
        'Only approved or converted referrals can have a commission payout.',
      );
    }
    if (payoutStatus !== 'UNPAID' && (dto.commissionAmount ?? current.commissionAmount) <= 0) {
      throw new BadRequestException('Set the commission amount before recording a payout.');
    }

    const row = await this.run('update referral', () =>
      this.prisma.partnerReferral.update({
        where: { id: referralId },
        data: {
          status,
          payoutStatus,
          ...(dto.commissionAmount !== undefined && { commissionAmount: dto.commissionAmount }),
          ...(dto.adminNotes !== undefined && { adminNotes: dto.adminNotes || null }),
        },
        include: { partner: true },
      }),
    );

    await this.audit('PARTNER_REFERRAL_UPDATED', adminEmail, {
      referral: row.referenceCode,
      status: row.status,
      commissionAmount: String(row.commissionAmount),
      payoutStatus: row.payoutStatus,
    });
    return this.toAdminReferral(row);
  }

  // ── Field tasks ──

  async listAllTasks(): Promise<AdminTaskItem[]> {
    await this.requireDatabase();
    const rows = await this.run('list all tasks', () =>
      this.prisma.technicianTask.findMany({
        include: { technician: true },
        orderBy: { scheduledAt: 'desc' },
        take: ADMIN_LIST_LIMIT,
      }),
    );
    return rows.map((row) => this.toAdminTask(row));
  }

  async listTechnicians(): Promise<AdminTechnicianOption[]> {
    await this.requireDatabase();
    const users = await this.run('list technicians', () =>
      this.prisma.user.findMany({
        where: {
          status: 'ACTIVE',
          roles: { some: { approvalStatus: 'APPROVED', role: { name: 'FREELANCER' } } },
        },
        orderBy: { name: 'asc' },
      }),
    );
    return users.map((u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone }));
  }

  async createTask(dto: CreateTaskDto, adminEmail: string): Promise<AdminTaskItem> {
    await this.requireDatabase();
    if (dto.technicianId) await this.assertAssignableTechnician(dto.technicianId);

    const row = await this.createWithReference('TSK', (referenceCode) =>
      this.prisma.technicianTask.create({
        data: {
          referenceCode,
          technicianId: dto.technicianId ?? null,
          taskType: dto.taskType,
          priority: dto.priority,
          customerName: dto.customerName,
          customerPhone: dto.customerPhone,
          customerAddress: dto.customerAddress,
          productName: dto.productName,
          productSerial: dto.productSerial || null,
          scheduledAt: new Date(dto.scheduledAt),
          instructions: dto.instructions,
          createdBy: adminEmail,
        },
        include: { technician: true },
      }),
    );

    await this.audit('TECHNICIAN_TASK_CREATED', adminEmail, {
      task: row.referenceCode,
      technician: row.technician?.email,
    });
    return this.toAdminTask(row);
  }

  async updateTask(taskId: string, dto: UpdateTaskDto, adminEmail: string): Promise<AdminTaskItem> {
    await this.requireDatabase();
    const current = await this.run('find task', () =>
      this.prisma.technicianTask.findUnique({ where: { id: taskId } }),
    );
    if (!current) throw new NotFoundException('Task not found');
    if (current.status === 'COMPLETED') {
      throw new BadRequestException('A completed task cannot be changed.');
    }
    if (dto.technicianId) await this.assertAssignableTechnician(dto.technicianId);

    const reassigned = dto.technicianId !== undefined && dto.technicianId !== current.technicianId;
    const row = await this.run('update task', () =>
      this.prisma.technicianTask.update({
        where: { id: taskId },
        data: {
          ...(dto.technicianId !== undefined && { technicianId: dto.technicianId }),
          ...(dto.scheduledAt !== undefined && { scheduledAt: new Date(dto.scheduledAt) }),
          // A new technician starts the task afresh; reopening a cancelled task does the same
          ...((dto.status || reassigned) && { status: dto.status ?? 'ASSIGNED' }),
        },
        include: { technician: true },
      }),
    );

    await this.audit('TECHNICIAN_TASK_UPDATED', adminEmail, {
      task: row.referenceCode,
      status: row.status,
      technician: row.technician?.email ?? 'unassigned',
    });
    return this.toAdminTask(row);
  }

  private async assertAssignableTechnician(userId: string): Promise<void> {
    const technician = await this.run('check technician', () =>
      this.prisma.user.findFirst({
        where: {
          id: userId,
          status: 'ACTIVE',
          roles: { some: { approvalStatus: 'APPROVED', role: { name: 'FREELANCER' } } },
        },
      }),
    );
    if (!technician) {
      throw new BadRequestException('Tasks can only be given to active, approved field technicians.');
    }
  }

  // ── Job seekers ──

  async listJobSeekers(): Promise<AdminJobSeekerItem[]> {
    await this.requireDatabase();
    const roles = await this.run('list job seekers', () =>
      this.prisma.userRole.findMany({
        where: { role: { name: 'JOB_SEEKER' } },
        include: { user: { include: { jobSeekerProfile: true } } },
        orderBy: { assignedAt: 'desc' },
        take: ADMIN_LIST_LIMIT,
      }),
    );
    return roles.map(({ user, approvalStatus }) => ({
      userId: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      approvalStatus: approvalStatus as ApprovalStatus,
      registeredAt: user.createdAt.toISOString(),
      profile: user.jobSeekerProfile ? this.toResumeProfile(user.jobSeekerProfile) : null,
    }));
  }

  // ===========================================================================
  // Helpers
  // ===========================================================================

  private async requireDatabase(): Promise<void> {
    if (!(await this.prisma.isHealthy())) throw this.unavailable();
  }

  /** Runs a query; database errors become a 503, while 4xx errors pass through unchanged */
  private async run<T>(operation: string, query: () => Promise<T>): Promise<T> {
    try {
      return await query();
    } catch (err: unknown) {
      this.fail(operation, err);
    }
  }

  private fail(operation: string, err: unknown): never {
    if (err instanceof HttpException) throw err;
    this.logger.error(`Failed to ${operation}: ${(err as Error).message}`);
    throw this.unavailable();
  }

  private unavailable(): ServiceUnavailableException {
    return new ServiceUnavailableException(
      'We could not reach the database. Please try again in a few minutes.',
    );
  }

  /** Creates a row with a fresh reference code, retrying in the rare case the code is taken */
  private async createWithReference<T>(prefix: string, create: (code: string) => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      const random = Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]);
      try {
        return await create(`${prefix}-${random.join('')}`);
      } catch (err: unknown) {
        const duplicate = err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002';
        if (!duplicate || attempt >= 5) this.fail(`create ${prefix} record`, err);
      }
    }
  }

  private async audit(
    event: string,
    adminEmail: string,
    metadata: Record<string, string | undefined>,
  ): Promise<void> {
    try {
      await this.prisma.authAuditLog.create({
        data: { event, metadata: { ...metadata, performedBy: adminEmail } },
      });
    } catch (err: unknown) {
      // The change itself is saved; a missing log line must not undo or fail it
      this.logger.error(`Failed to record audit event ${event}: ${(err as Error).message}`);
    }
  }

  /** Start and end of today in India, as UTC timestamps */
  private istDayBounds(now = Date.now()): { start: number; end: number } {
    const shifted = new Date(now + IST_OFFSET_MS);
    const start =
      Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) - IST_OFFSET_MS;
    return { start, end: start + 24 * 60 * 60 * 1000 };
  }

  private toProductItem(row: ProductListing): OwnerProductItem {
    return {
      id: row.id,
      name: row.name,
      category: row.category,
      dailyRate: row.dailyRate,
      securityDeposit: row.securityDeposit,
      minDurationDays: row.minDurationDays,
      maxDurationDays: row.maxDurationDays,
      status: row.status as ProductListingStatus,
      images: row.images,
      totalQuantity: row.totalQuantity,
      // Nothing can be rented yet, so every unit is available
      availableQuantity: row.totalQuantity,
      rentedQuantity: 0,
      reservedQuantity: 0,
      unavailableQuantity: 0,
      location: row.location,
      rejectionReason: row.rejectionReason ?? undefined,
      createdAt: row.createdAt.toISOString(),
    };
  }

  private toAdminListing(row: ListingWithOwner): AdminListingItem {
    return {
      ...this.toProductItem(row),
      ownerId: row.ownerId,
      ownerName: row.owner.name,
      ownerEmail: row.owner.email,
      ownerPhone: row.owner.phone,
      reviewedBy: row.reviewedBy,
      reviewedAt: row.reviewedAt?.toISOString() ?? null,
    };
  }

  private toReferralItem(row: PartnerReferral): PartnerReferralItem {
    const approvalStatus = EARNING_REFERRAL_STATUSES.includes(row.status)
      ? 'APPROVED'
      : row.status === 'REJECTED'
        ? 'REJECTED'
        : 'PENDING';
    return {
      id: row.id,
      referenceId: row.referenceCode,
      name: row.name,
      company: row.company ?? undefined,
      contactEmail: row.contactEmail,
      contactPhone: row.contactPhone,
      location: row.location,
      referralType: row.referralType as ReferralType,
      description: row.description,
      status: row.status as ReferralStatus,
      commissionEligible: row.status !== 'REJECTED',
      commissionAmount: row.commissionAmount,
      approvalStatus,
      payoutStatus: row.payoutStatus,
      submittedAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toAdminReferral(row: ReferralWithPartner): AdminReferralItem {
    return {
      ...this.toReferralItem(row),
      partnerId: row.partnerId,
      partnerName: row.partner.name,
      partnerEmail: row.partner.email,
      adminNotes: row.adminNotes,
    };
  }

  private toTaskItem(row: TechnicianTask): TechnicianTaskItem {
    return {
      id: row.id,
      taskId: row.referenceCode,
      taskType: row.taskType as TechnicianTaskType,
      priority: row.priority,
      customerName: row.customerName,
      customerPhone: row.customerPhone,
      customerAddress: row.customerAddress,
      productName: row.productName,
      productSerial: row.productSerial ?? undefined,
      scheduledAt: row.scheduledAt.toISOString(),
      status: row.status as TechnicianTaskStatus,
      instructions: row.instructions,
      beforeServiceImages: row.beforeImages,
      afterServiceImages: row.afterImages,
      serviceNotes: row.serviceNotes ?? undefined,
      damageReported: row.damageReported,
      damageNotes: row.damageNotes ?? undefined,
    };
  }

  private toAdminTask(row: TaskWithTechnician): AdminTaskItem {
    return {
      ...this.toTaskItem(row),
      technicianId: row.technicianId,
      technicianName: row.technician?.name ?? null,
      technicianEmail: row.technician?.email ?? null,
      createdBy: row.createdBy,
      createdAt: row.createdAt.toISOString(),
      completedAt: row.completedAt?.toISOString() ?? null,
    };
  }

  private toResumeProfile(row: JobSeekerProfile): JobSeekerResumeProfile {
    return {
      headline: row.headline ?? undefined,
      yearsOfExperience: row.yearsOfExperience ?? undefined,
      skills: row.skills,
      resumeFilename: row.resumeFilename ?? undefined,
      resumeFileUrl: row.resumeFileUrl ?? undefined,
      portfolioUrl: row.portfolioUrl ?? undefined,
      uploadedAt: row.updatedAt.toISOString(),
    };
  }
}

