import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ServiceUnavailableException,
  Optional,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { ADMIN_ROLES, AuthService } from '../auth/auth.service';
import {
  AccountStatus,
  ApprovalStatus,
  AuthUser,
  RoleType,
  CustomerDashboardOverview,
  CustomerRentalItem,
  CustomerAddress,
  CustomerSupportTicket,
  RentalStatus,
  PaymentStatus,
  OwnerDashboardOverview,
  OwnerProductItem,
  OwnerRentalRequest,
  OwnerEarningsSummary,
  ProductListingStatus,
  PartnerDashboardOverview,
  PartnerReferralItem,
  ReferralStatus,
  ReferralType,
  TechnicianDashboardOverview,
  TechnicianTaskItem,
  TechnicianTaskStatus,
  TechnicianTaskType,
  JobSeekerDashboardOverview,
  JobApplicationItem,
  JobApplicationStatus,
  JobSeekerResumeProfile,
  AdminDashboardOverview,
  AdminUserListItem,
  AdminAuditLogItem,
} from '@rental-platform/types';

@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  // In-Memory store for Phase 4 entities (synchronized with relational DB if active)
  private rentals: CustomerRentalItem[] = [];
  private addresses: Map<string, CustomerAddress[]> = new Map();
  private supportTickets: CustomerSupportTicket[] = [];
  private savedProducts: Map<string, string[]> = new Map();

  private ownerProducts: OwnerProductItem[] = [];
  private rentalRequests: OwnerRentalRequest[] = [];
  private ownerEarnings: Map<string, OwnerEarningsSummary> = new Map();

  private partnerReferrals: PartnerReferralItem[] = [];
  private technicianTasks: TechnicianTaskItem[] = [];
  private jobApplications: JobApplicationItem[] = [];
  private resumeProfiles: Map<string, JobSeekerResumeProfile> = new Map();
  private auditLogs: AdminAuditLogItem[] = [];

  // Record id -> user who created it. Sample records have no owner and are visible to everyone
  // holding the role; anything a user submits is private to them (and administrators).
  private readonly recordOwners = new Map<string, string>();

  private visibleTo<T extends { id: string }>(records: T[], userId?: string): T[] {
    if (!userId) return records;
    return records.filter((r) => {
      const owner = this.recordOwners.get(r.id);
      return !owner || owner === userId;
    });
  }

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly authService?: AuthService,
  ) {
    // Sample records are for local development and tests only
    if (!this.isProduction) this.seedInitialData();
  }

  private get isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  }

  /** The in-memory fallback must never stand in for the database in production */
  private async isDatabaseReady(): Promise<boolean> {
    const healthy = await this.prisma.isHealthy();
    if (!healthy && this.isProduction) this.failUnavailable();
    return healthy;
  }

  private failUnavailable(): never {
    throw new ServiceUnavailableException(
      'The service is temporarily unavailable. Please try again shortly.',
    );
  }

  private seedInitialData() {
    // 1. Initial Rentals
    this.rentals = [
      {
        id: 'rent-101',
        rentalId: 'RN-88219',
        productId: 'prod-001',
        productName: 'Sony FX3 Cinema Camera Kit',
        productImage: '/hero/cctv-cameras.jpg',
        category: 'Camera Equipment',
        startDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        returnDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        rentalStatus: RentalStatus.ACTIVE,
        paymentStatus: PaymentStatus.PAID,
        dailyRate: 3500,
        totalAmount: 24500,
        securityDeposit: 15000,
        deliveryAddress: '24 MG Road, Industrial Hub, Pune 411001',
      },
      {
        id: 'rent-102',
        rentalId: 'RN-88204',
        productId: 'prod-002',
        productName: '15kVA Silent Diesel Generator Set',
        productImage: '/hero/solar-solutions.jpg',
        category: 'Power & Energy',
        startDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        returnDeadline: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        rentalStatus: RentalStatus.RETURNED,
        paymentStatus: PaymentStatus.PAID,
        dailyRate: 4200,
        totalAmount: 42000,
        securityDeposit: 20000,
        deliveryAddress: 'Site 4B, Hinjewadi Phase 2, Pune 411057',
      },
    ];

    // 2. Owner Products
    this.ownerProducts = [
      {
        id: 'op-001',
        name: 'High-Capacity Fiber Fusion Splicer Kit',
        category: 'Telecom & Networking',
        dailyRate: 2800,
        securityDeposit: 12000,
        minDurationDays: 1,
        maxDurationDays: 30,
        status: ProductListingStatus.ACTIVE,
        images: ['/products/epabx-system.jpg'],
        totalQuantity: 6,
        availableQuantity: 4,
        rentedQuantity: 2,
        reservedQuantity: 0,
        unavailableQuantity: 0,
        location: 'Pune Tech Zone',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'op-002',
        name: '42U Heavy Duty Server Rack with Cooling Unit',
        category: 'IT & Data Centers',
        dailyRate: 1500,
        securityDeposit: 8000,
        minDurationDays: 3,
        maxDurationDays: 90,
        status: ProductListingStatus.ACTIVE,
        images: ['/products/server-rack-cabinet.jpg'],
        totalQuantity: 4,
        availableQuantity: 3,
        rentedQuantity: 1,
        reservedQuantity: 0,
        unavailableQuantity: 0,
        location: 'Mumbai Central Depot',
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'op-003',
        name: '500W Portable Solar Generator Battery Pack',
        category: 'Power & Energy',
        dailyRate: 1100,
        securityDeposit: 5000,
        minDurationDays: 2,
        maxDurationDays: 14,
        status: ProductListingStatus.PENDING_APPROVAL,
        images: ['/products/solar-system.jpg'],
        totalQuantity: 3,
        availableQuantity: 3,
        rentedQuantity: 0,
        reservedQuantity: 0,
        unavailableQuantity: 0,
        location: 'Pune Tech Zone',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // 3. Rental Requests
    this.rentalRequests = [
      {
        id: 'req-201',
        requestId: 'REQ-9901',
        customerName: 'Aarav Sharma',
        customerEmail: 'aarav@enterprise.in',
        productName: 'High-Capacity Fiber Fusion Splicer Kit',
        productId: 'op-001',
        requestedDuration: '5 Days',
        startDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        rentalAmount: 14000,
        securityDeposit: 12000,
        location: 'Pune Sector 7',
        requestDate: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        status: 'NEW',
      },
    ];

    // 4. Partner Referrals
    this.partnerReferrals = [
      {
        id: 'ref-301',
        referenceId: 'REF-771',
        name: 'Nexus Infrastructure Pvt Ltd',
        company: 'Nexus Infra',
        contactEmail: 'procure@nexusinfra.com',
        contactPhone: '+91 98220 11223',
        location: 'Mumbai',
        referralType: ReferralType.BUSINESS_LEAD,
        description: 'Requires ongoing 6-month site rental for telecom backup batteries and generators.',
        status: ReferralStatus.APPROVED,
        commissionEligible: true,
        commissionAmount: 8500,
        approvalStatus: 'APPROVED',
        payoutStatus: 'UNPAID',
        submittedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: 'ref-302',
        referenceId: 'REF-772',
        name: 'Apex Studio Rentals',
        company: 'Apex Media',
        contactEmail: 'contact@apexstudio.in',
        contactPhone: '+91 97654 32109',
        location: 'Pune',
        referralType: ReferralType.PRODUCT_OWNER,
        description: 'Supplier with 15+ high end camera bodies and lighting rigs looking to list inventory.',
        status: ReferralStatus.UNDER_REVIEW,
        commissionEligible: true,
        commissionAmount: 5000,
        approvalStatus: 'PENDING',
        payoutStatus: 'UNPAID',
        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // 5. Technician Tasks
    this.technicianTasks = [
      {
        id: 'tsk-401',
        taskId: 'TSK-5510',
        taskType: TechnicianTaskType.INSTALLATION,
        priority: 'HIGH',
        customerName: 'Kavita Deshmukh',
        customerPhone: '+91 98450 12345',
        customerAddress: 'Tower 3, Magarpatta City, Hadapsar, Pune',
        productName: 'Commercial RO Alkaline Water Purifier',
        productSerial: 'JS-RO-9941B',
        scheduledAt: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        status: TechnicianTaskStatus.ASSIGNED,
        instructions: 'Complete inlet pipe fitting, conduct TDS check, document reading.',
        beforeServiceImages: [],
        afterServiceImages: [],
      },
      {
        id: 'tsk-402',
        taskId: 'TSK-5508',
        taskType: TechnicianTaskType.RETURN_INSPECTION,
        priority: 'MEDIUM',
        customerName: 'Apex Data Systems',
        customerPhone: '+91 99231 66778',
        customerAddress: 'Plot 12, Bhosari MIDC, Pune',
        productName: '15kVA Silent Diesel Generator Set',
        productSerial: 'DG-15K-003',
        scheduledAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        status: TechnicianTaskStatus.COMPLETED,
        instructions: 'Inspect fuel level, battery terminals, verify hour meter log.',
        beforeServiceImages: ['/hero/solar-solutions.jpg'],
        afterServiceImages: ['/hero/solar-solutions.jpg'],
        serviceNotes: 'Machine returned in excellent condition. Hour meter: 312 hrs.',
      },
    ];

    // 6. Job Applications
    this.jobApplications = [
      {
        id: 'app-501',
        applicationId: 'APP-1029',
        jobTitle: 'Field Equipment Service Specialist',
        department: 'Field Operations',
        location: 'Pune / Maharashtra',
        applicationDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        status: JobApplicationStatus.SHORTLISTED,
        lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        interviewDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        notes: 'Technical assessment passed with 92% score. Scheduled for technical interview.',
      },
      {
        id: 'app-502',
        applicationId: 'APP-1014',
        jobTitle: 'Commercial Fleet Account Manager',
        department: 'Business Partnerships',
        location: 'Mumbai',
        applicationDate: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
        status: JobApplicationStatus.UNDER_REVIEW,
        lastUpdated: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // 7. Audit Logs
    this.auditLogs = [
      {
        id: 'log-001',
        userEmail: 'admin@jainsolutions.com',
        event: 'SYSTEM_BOOTSTRAP',
        ipAddress: '127.0.0.1',
        userAgent: 'Internal System Bootstrapper',
        metadata: { phase: 'Phase 4 — Multi-Role Ecosystem' },
        createdAt: new Date().toISOString(),
      },
    ];
  }

  // ===========================================================================
  // A. CUSTOMER DASHBOARD METHODS
  // ===========================================================================

  async getCustomerDashboard(userId: string): Promise<CustomerDashboardOverview> {
    const active = this.rentals.filter((r) => r.rentalStatus === RentalStatus.ACTIVE);
    const completed = this.rentals.filter((r) => r.rentalStatus === RentalStatus.RETURNED);
    const pending = this.rentals.filter((r) => r.rentalStatus === RentalStatus.PENDING_CONFIRMATION);
    const saved = this.savedProducts.get(userId) || [];

    return {
      totalRentals: this.rentals.length,
      activeRentals: active.length,
      pendingRequests: pending.length,
      completedRentals: completed.length,
      upcomingReturns: active.length,
      savedProductsCount: saved.length,
      recentActivity: [
        {
          id: 'act-1',
          description: 'Rental active for Sony FX3 Cinema Camera Kit',
          timestamp: new Date().toISOString(),
          type: 'RENTAL',
        },
        {
          id: 'act-2',
          description: 'Payment verified: ₹24,500',
          timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
          type: 'PAYMENT',
        },
      ],
      activeRentalsList: active,
    };
  }

  async getCustomerRentals(status?: string): Promise<CustomerRentalItem[]> {
    if (status === 'active') {
      return this.rentals.filter((r) => r.rentalStatus === RentalStatus.ACTIVE);
    }
    if (status === 'history') {
      return this.rentals.filter((r) => r.rentalStatus !== RentalStatus.ACTIVE);
    }
    return this.rentals;
  }

  async getCustomerAddresses(userId: string): Promise<CustomerAddress[]> {
    if (!this.addresses.has(userId)) {
      this.addresses.set(userId, [
        {
          id: 'addr-1',
          type: 'HOME',
          label: 'Primary Residence',
          street: 'Flat 402, Royal Palms, Koregaon Park',
          city: 'Pune',
          state: 'Maharashtra',
          postalCode: '411001',
          country: 'India',
          isDefault: true,
        },
        {
          id: 'addr-2',
          type: 'OFFICE',
          label: 'Corporate Office',
          street: 'Floor 6, Synergy Tech Park, Viman Nagar',
          city: 'Pune',
          state: 'Maharashtra',
          postalCode: '411014',
          country: 'India',
          isDefault: false,
        },
      ]);
    }
    return this.addresses.get(userId) || [];
  }

  async addCustomerAddress(userId: string, data: Partial<CustomerAddress>): Promise<CustomerAddress> {
    const list = await this.getCustomerAddresses(userId);
    const newAddr: CustomerAddress = {
      id: `addr-${randomUUID()}`,
      type: data.type || 'HOME',
      label: data.label || 'New Address',
      street: data.street || '',
      city: data.city || '',
      state: data.state || '',
      postalCode: data.postalCode || '',
      country: data.country || 'India',
      isDefault: data.isDefault ?? false,
    };
    list.push(newAddr);
    this.addresses.set(userId, list);
    return newAddr;
  }

  async requestRentalExtension(rentalId: string, days: number): Promise<{ success: boolean; message: string }> {
    const rental = this.rentals.find((r) => r.id === rentalId || r.rentalId === rentalId);
    if (!rental) throw new NotFoundException('Rental record not found');
    rental.extensionRequested = true;
    return {
      success: true,
      message: `Extension request for ${days} days submitted. Our support team will confirm shortly.`,
    };
  }

  async reportRentalIssue(rentalId: string, issue: string): Promise<{ success: boolean; message: string }> {
    const rental = this.rentals.find((r) => r.id === rentalId || r.rentalId === rentalId);
    if (!rental) throw new NotFoundException('Rental record not found');
    rental.issueReported = issue;
    return {
      success: true,
      message: 'Issue report received. A field technician has been dispatched to assist you.',
    };
  }

  // ===========================================================================
  // B. PRODUCT OWNER DASHBOARD METHODS
  // ===========================================================================

  async getOwnerDashboard(userId?: string): Promise<OwnerDashboardOverview> {
    const products = this.visibleTo(this.ownerProducts, userId);
    const activeListings = products.filter((p) => p.status === ProductListingStatus.ACTIVE);
    const pendingApproval = products.filter((p) => p.status === ProductListingStatus.PENDING_APPROVAL);
    const newRequests = this.rentalRequests.filter((r) => r.status === 'NEW');

    let totalRented = 0;
    let totalAvail = 0;
    let totalQty = 0;
    let totalReserved = 0;

    for (const p of products) {
      totalQty += p.totalQuantity;
      totalAvail += p.availableQuantity;
      totalRented += p.rentedQuantity;
      totalReserved += p.reservedQuantity;
    }

    return {
      totalListedProducts: products.length,
      activeListings: activeListings.length,
      pendingApproval: pendingApproval.length,
      activeRentals: totalRented,
      newRentalRequests: newRequests.length,
      totalRentalRevenue: 98500,
      pendingPayouts: 14200,
      inventorySummary: {
        totalQuantity: totalQty,
        availableQuantity: totalAvail,
        rentedQuantity: totalRented,
        reservedQuantity: totalReserved,
        unavailableQuantity: 0,
      },
      recentRequests: this.rentalRequests,
    };
  }

  async getOwnerProducts(userId?: string): Promise<OwnerProductItem[]> {
    return this.visibleTo(this.ownerProducts, userId);
  }

  async addOwnerProduct(data: {
    name: string;
    category: string;
    dailyRate: number;
    securityDeposit: number;
    minDurationDays: number;
    maxDurationDays: number;
    totalQuantity: number;
    location: string;
    images?: string[];
  }, userId?: string): Promise<OwnerProductItem> {
    const newProd: OwnerProductItem = {
      id: `op-${randomUUID()}`,
      name: data.name,
      category: data.category,
      dailyRate: Number(data.dailyRate),
      securityDeposit: Number(data.securityDeposit),
      minDurationDays: Number(data.minDurationDays) || 1,
      maxDurationDays: Number(data.maxDurationDays) || 30,
      status: ProductListingStatus.PENDING_APPROVAL, // Submitted for admin review
      images: data.images?.length ? data.images : ['/products/server-rack-cabinet.jpg'],
      totalQuantity: Number(data.totalQuantity) || 1,
      availableQuantity: Number(data.totalQuantity) || 1,
      rentedQuantity: 0,
      reservedQuantity: 0,
      unavailableQuantity: 0,
      location: data.location || 'Pune Tech Zone',
      createdAt: new Date().toISOString(),
    };
    this.ownerProducts.unshift(newProd);
    if (userId) this.recordOwners.set(newProd.id, userId);

    this.auditLogs.unshift({
      id: `log-${randomUUID()}`,
      event: 'PRODUCT_SUBMITTED_FOR_REVIEW',
      metadata: { productId: newProd.id, name: newProd.name },
      createdAt: new Date().toISOString(),
    });

    return newProd;
  }

  async updateOwnerProductStatus(
    productId: string,
    status: ProductListingStatus,
    userId?: string,
  ): Promise<OwnerProductItem> {
    const prod = this.visibleTo(this.ownerProducts, userId).find((p) => p.id === productId);
    if (!prod) throw new NotFoundException('Product not found');

    // Pausing or resuming must never bypass administrator review
    const reviewed = [
      ProductListingStatus.ACTIVE,
      ProductListingStatus.INACTIVE,
      ProductListingStatus.APPROVED,
    ];
    if (!reviewed.includes(prod.status)) {
      throw new BadRequestException('This listing must be approved by an administrator first.');
    }
    prod.status = status;
    return prod;
  }

  async getOwnerRentalRequests(): Promise<OwnerRentalRequest[]> {
    return this.rentalRequests;
  }

  async updateRentalRequestStatus(requestId: string, status: 'ACCEPTED' | 'REJECTED'): Promise<OwnerRentalRequest> {
    const req = this.rentalRequests.find((r) => r.id === requestId || r.requestId === requestId);
    if (!req) throw new NotFoundException('Rental request not found');
    req.status = status;
    return req;
  }

  async getOwnerEarnings(): Promise<OwnerEarningsSummary> {
    return {
      grossRentalRevenue: 125000,
      platformCommission: 18750, // 15% platform commission
      netEarnings: 106250,
      pendingPayouts: 14200,
      completedPayouts: 92050,
      payoutHistory: [
        {
          id: 'pay-001',
          reference: 'PO-2026-091',
          amount: 52000,
          status: 'COMPLETED',
          date: '2026-10-15',
          method: 'Direct Bank NEFT (HDFC Bank)',
        },
        {
          id: 'pay-002',
          reference: 'PO-2026-098',
          amount: 40050,
          status: 'COMPLETED',
          date: '2026-10-30',
          method: 'Direct Bank NEFT (HDFC Bank)',
        },
      ],
    };
  }

  // ===========================================================================
  // C. COMMERCIAL PARTNER DASHBOARD METHODS
  // ===========================================================================

  async getPartnerDashboard(userId?: string): Promise<PartnerDashboardOverview> {
    const referrals = this.visibleTo(this.partnerReferrals, userId);
    const total = referrals.length;
    const approved = referrals.filter((r) => r.status === ReferralStatus.APPROVED).length;
    const converted = referrals.filter((r) => r.status === ReferralStatus.CONVERTED).length;
    const underReview = referrals.filter((r) => r.status === ReferralStatus.UNDER_REVIEW).length;
    const rejected = referrals.filter((r) => r.status === ReferralStatus.REJECTED).length;

    let earned = 0;
    let pending = 0;
    let paid = 0;

    for (const r of referrals) {
      if (r.payoutStatus === 'PAID') {
        paid += r.commissionAmount;
      } else if (r.approvalStatus === 'APPROVED') {
        pending += r.commissionAmount;
      }
      if (r.approvalStatus === 'APPROVED') {
        earned += r.commissionAmount;
      }
    }

    return {
      totalReferrals: total,
      newReferrals: underReview,
      approvedReferrals: approved,
      convertedReferrals: converted,
      rejectedReferrals: rejected,
      totalCommissionEarned: earned,
      pendingCommission: pending,
      paidCommission: paid,
      recentReferrals: referrals,
    };
  }

  async getPartnerReferrals(userId?: string): Promise<PartnerReferralItem[]> {
    return this.visibleTo(this.partnerReferrals, userId);
  }

  async submitPartnerReferral(data: {
    name: string;
    company?: string;
    contactEmail: string;
    contactPhone: string;
    location: string;
    referralType: ReferralType;
    description: string;
  }, userId?: string): Promise<PartnerReferralItem> {
    const newRef: PartnerReferralItem = {
      id: `ref-${randomUUID()}`,
      referenceId: `REF-${Math.floor(100 + Math.random() * 900)}`,
      name: data.name,
      company: data.company,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      location: data.location,
      referralType: data.referralType,
      description: data.description,
      status: ReferralStatus.SUBMITTED,
      commissionEligible: true,
      commissionAmount: 5000, // Standard baseline commission configured by admin
      approvalStatus: 'PENDING',
      payoutStatus: 'UNPAID',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.partnerReferrals.unshift(newRef);
    if (userId) this.recordOwners.set(newRef.id, userId);
    return newRef;
  }

  // ===========================================================================
  // D. FIELD TECHNICIAN DASHBOARD METHODS
  // ===========================================================================

  async getTechnicianDashboard(): Promise<TechnicianDashboardOverview> {
    const assigned = this.technicianTasks.filter((t) => t.status === TechnicianTaskStatus.ASSIGNED);
    const inProgress = this.technicianTasks.filter((t) => t.status === TechnicianTaskStatus.IN_PROGRESS);
    const completed = this.technicianTasks.filter((t) => t.status === TechnicianTaskStatus.COMPLETED);

    return {
      assignedTasks: this.technicianTasks.length,
      pendingTasks: assigned.length,
      todayTasks: assigned.length + inProgress.length,
      completedTasks: completed.length,
      upcomingAssignments: assigned.length,
      serviceIssues: this.technicianTasks.filter((t) => t.damageReported).length,
      tasksList: this.technicianTasks,
    };
  }

  async getTechnicianTasks(): Promise<TechnicianTaskItem[]> {
    return this.technicianTasks;
  }

  async updateTechnicianTaskStatus(
    taskId: string,
    status: TechnicianTaskStatus,
    serviceNotes?: string,
    damageReported?: boolean,
    damageNotes?: string,
  ): Promise<TechnicianTaskItem> {
    const task = this.technicianTasks.find((t) => t.id === taskId || t.taskId === taskId);
    if (!task) throw new NotFoundException('Task not found');
    task.status = status;
    if (serviceNotes) task.serviceNotes = serviceNotes;
    if (damageReported !== undefined) task.damageReported = damageReported;
    if (damageNotes) task.damageNotes = damageNotes;
    return task;
  }

  async uploadTaskProof(
    taskId: string,
    type: 'before' | 'after',
    imageUrl: string,
  ): Promise<TechnicianTaskItem> {
    const task = this.technicianTasks.find((t) => t.id === taskId || t.taskId === taskId);
    if (!task) throw new NotFoundException('Task not found');
    if (type === 'before') {
      task.beforeServiceImages.push(imageUrl);
    } else {
      task.afterServiceImages.push(imageUrl);
    }
    return task;
  }

  // ===========================================================================
  // E. JOB SEEKER DASHBOARD METHODS
  // ===========================================================================

  async getJobSeekerDashboard(userId: string): Promise<JobSeekerDashboardOverview> {
    const underReview = this.jobApplications.filter((a) => a.status === JobApplicationStatus.UNDER_REVIEW);
    const shortlisted = this.jobApplications.filter((a) => a.status === JobApplicationStatus.SHORTLISTED);
    const interview = this.jobApplications.filter((a) => a.status === JobApplicationStatus.INTERVIEW_SCHEDULED);
    const rejected = this.jobApplications.filter((a) => a.status === JobApplicationStatus.REJECTED);

    const profile = this.resumeProfiles.get(userId) || {
      headline: 'Certified Telecom & Field Operations Specialist',
      yearsOfExperience: 4,
      skills: ['Fiber Optics Splicing', 'OTDR Testing', 'EPABX Installation', 'Network Rack Cabling'],
      resumeFilename: 'Resume_Technical_2026.pdf',
      uploadedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    };

    return {
      totalApplications: this.jobApplications.length,
      applicationsUnderReview: underReview.length,
      shortlistedApplications: shortlisted.length,
      interviewInvitations: interview.length,
      rejectedApplications: rejected.length,
      resumeProfile: profile,
      applicationsList: this.jobApplications,
    };
  }

  async getJobApplications(): Promise<JobApplicationItem[]> {
    return this.jobApplications;
  }

  async updateResumeProfile(userId: string, data: Partial<JobSeekerResumeProfile>): Promise<JobSeekerResumeProfile> {
    const current = this.resumeProfiles.get(userId) || { skills: [] };
    const updated: JobSeekerResumeProfile = {
      ...current,
      ...data,
      uploadedAt: new Date().toISOString(),
    };
    this.resumeProfiles.set(userId, updated);
    return updated;
  }

  // ===========================================================================
  // F. SUPER ADMIN DASHBOARD METHODS
  // ===========================================================================

  async getAdminDashboard(): Promise<AdminDashboardOverview> {
    const users = await this.getAllUsers();
    let customers = 0;
    let owners = 0;
    let partners = 0;
    let techs = 0;
    let seekers = 0;
    let admins = 0;
    let pendingRoleApprovals = 0;

    for (const u of users) {
      for (const r of u.roles) {
        if (r.approvalStatus === ApprovalStatus.PENDING_REVIEW) {
          pendingRoleApprovals += 1;
        }
        if (r.name === RoleType.CUSTOMER) customers++;
        else if (r.name === RoleType.PRODUCT_OWNER) owners++;
        else if (r.name === RoleType.PARTNER) partners++;
        else if (r.name === RoleType.FREELANCER) techs++;
        else if (r.name === RoleType.JOB_SEEKER) seekers++;
        else if (
          [
            RoleType.SUPER_ADMIN,
            RoleType.ADMIN,
            RoleType.OPERATIONS,
            RoleType.CATALOGUE_MANAGER,
            RoleType.FINANCE,
            RoleType.HR,
            RoleType.CUSTOMER_SUPPORT,
          ].includes(r.name)
        ) {
          admins++;
        }
      }
    }

    const pendingProductApprovals = this.ownerProducts.filter(
      (p) => p.status === ProductListingStatus.PENDING_APPROVAL,
    ).length;

    const totalPlatformVolume = this.rentals.reduce((sum, r) => sum + (r.totalAmount || 0), 0);

    return {
      totalUsers: users.length,
      totalCustomers: customers,
      totalProductOwners: owners,
      totalPartners: partners,
      totalTechnicians: techs,
      totalJobSeekers: seekers,
      totalAdministrators: admins,
      pendingRoleApprovals,
      pendingProductApprovals,
      activeRentalsCount: this.rentals.filter((r) => r.rentalStatus === RentalStatus.ACTIVE).length,
      totalPlatformVolume,
      systemHealth: 'OPERATIONAL',
    };
  }

  async getAllUsers(search?: string, role?: string, status?: string): Promise<AdminUserListItem[]> {
    const isHealthy = await this.isDatabaseReady();
    let userList: AdminUserListItem[] = [];

    if (isHealthy) {
      try {
        const dbUsers = await this.prisma.user.findMany({
          include: {
            roles: {
              include: { role: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        });

        userList = dbUsers.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          status: u.status as AccountStatus,
          emailVerified: !!u.emailVerifiedAt,
          roles: u.roles.map((r) => ({
            name: r.role.name as RoleType,
            approvalStatus: r.approvalStatus as ApprovalStatus,
          })),
          createdAt: u.createdAt.toISOString(),
        }));
      } catch (err: unknown) {
        this.logger.warn(`Prisma getAllUsers fallback: ${(err as Error).message}`);
        if (this.isProduction) this.failUnavailable();
      }
    }

    if (userList.length === 0 && this.authService && !this.isProduction) {
      userList = this.authService.getAllUsers();
    }

    if (userList.length === 0 && !this.isProduction) {
      userList = [
        {
          id: 'usr-admin-1',
          name: 'Platform Administrator',
          email: 'admin@jainsolutions.com',
          phone: '+91 99999 00000',
          status: AccountStatus.ACTIVE,
          emailVerified: true,
          roles: [{ name: RoleType.SUPER_ADMIN, approvalStatus: ApprovalStatus.APPROVED }],
          createdAt: new Date().toISOString(),
        },
      ];
    }

    // Apply filtering
    return userList.filter((u) => {
      if (search) {
        const q = search.toLowerCase();
        const matches = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (role) {
        const hasRole = u.roles.some((r: any) => r.name === role);
        if (!hasRole) return false;
      }
      if (status) {
        if (u.status !== status) return false;
      }
      return true;
    });
  }

  /**
   * Guards against privilege escalation: only a Super Administrator may touch administrator
   * accounts or administrative roles, and nobody may change their own access.
   */
  async assertCanManageUser(actor: AuthUser, userId: string, role?: RoleType): Promise<void> {
    if (actor.id === userId) {
      throw new ForbiddenException('You cannot change your own account access.');
    }

    const target = await this.authService?.getUserById(userId);
    if (!target) throw new NotFoundException('User not found');
    if (role && !target.roles.some((r) => r.name === role)) {
      throw new NotFoundException('This user does not have the requested role');
    }

    const isSuperAdmin = actor.roles.some(
      (r) => r.name === RoleType.SUPER_ADMIN && r.approvalStatus === ApprovalStatus.APPROVED,
    );
    const touchesAdmin =
      (role && ADMIN_ROLES.includes(role)) || target.roles.some((r) => ADMIN_ROLES.includes(r.name));
    if (touchesAdmin && !isSuperAdmin) {
      throw new ForbiddenException('Only a Super Administrator can manage administrator accounts.');
    }
  }

  /** Administrative actions are kept in the audit table when a database is available */
  private async recordAudit(
    event: string,
    userEmail: string | undefined,
    metadata: Record<string, string | boolean | undefined>,
  ): Promise<void> {
    if (await this.prisma.isHealthy()) {
      try {
        await this.prisma.authAuditLog.create({
          data: { event, metadata: { ...metadata, performedBy: userEmail } },
        });
        return;
      } catch (err: unknown) {
        this.logger.error(`Failed to persist audit event ${event}: ${(err as Error).message}`);
      }
    }
    this.auditLogs.unshift({
      id: `log-${randomUUID()}`,
      userEmail,
      event,
      metadata,
      createdAt: new Date().toISOString(),
    });
  }

  async updateUserStatus(userId: string, status: AccountStatus, adminUserEmail: string): Promise<boolean> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        await this.prisma.user.update({
          where: { id: userId },
          data: { status },
        });
      } catch (err: unknown) {
        // Reporting success for a suspension that did not happen would be dangerous
        this.logger.error(`Failed to update user status: ${(err as Error).message}`);
        throw new NotFoundException('The account could not be updated.');
      }
    }

    if (this.authService) {
      this.authService.updateUserStatusInMemory(userId, status);
    }

    await this.recordAudit('USER_STATUS_CHANGE', adminUserEmail, { targetUserId: userId, newStatus: status });

    return true;
  }

  async approveOrRejectUserRole(
    userId: string,
    roleName: RoleType,
    approvalStatus: ApprovalStatus,
    adminEmail: string,
  ): Promise<boolean> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        const role = await this.prisma.role.findUnique({ where: { name: roleName as any } });
        if (!role && this.isProduction) throw new NotFoundException('Role not found');
        if (role) {
          await this.prisma.userRole.update({
            where: {
              userId_roleId: {
                userId,
                roleId: role.id,
              },
            },
            data: {
              approvalStatus,
              approvedAt: approvalStatus === ApprovalStatus.APPROVED ? new Date() : null,
              approvedBy: adminEmail,
            },
          });
        }
      } catch (err: unknown) {
        this.logger.error(`Failed to update role approval: ${(err as Error).message}`);
        throw new NotFoundException('The role could not be updated.');
      }
    }

    if (this.authService) {
      this.authService.updateUserRoleApprovalInMemory(userId, roleName, approvalStatus);
    }

    await this.recordAudit('ROLE_APPROVAL_CHANGED', adminEmail, { targetUserId: userId, roleName, approvalStatus });

    return true;
  }

  async approveProductListing(
    productId: string,
    approved: boolean,
    reason?: string,
    adminEmail?: string,
  ): Promise<OwnerProductItem> {
    const prod = this.ownerProducts.find((p) => p.id === productId);
    if (!prod) throw new NotFoundException('Product listing not found');

    prod.status = approved ? ProductListingStatus.ACTIVE : ProductListingStatus.REJECTED;
    if (reason) prod.rejectionReason = reason;

    await this.recordAudit(
      approved ? 'PRODUCT_LISTING_APPROVED' : 'PRODUCT_LISTING_REJECTED',
      adminEmail,
      { productId, approved, reason },
    );

    return prod;
  }

  async getAllAuditLogs(): Promise<AdminAuditLogItem[]> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        const dbLogs = await this.prisma.authAuditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: { user: true },
        });

        if (dbLogs.length > 0) {
          return dbLogs.map((l) => ({
            id: l.id,
            userId: l.userId,
            userEmail: l.user?.email,
            event: l.event,
            ipAddress: l.ipAddress,
            userAgent: l.userAgent,
            metadata: l.metadata as any,
            createdAt: l.createdAt.toISOString(),
          }));
        }
      } catch {
        if (this.isProduction) this.failUnavailable();
      }
    }
    return this.auditLogs;
  }
}
