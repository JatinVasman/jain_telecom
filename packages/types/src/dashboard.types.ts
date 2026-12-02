/**
 * Multi-Role Dashboard Ecosystem Types — Phase 4
 */

import { RoleType, AccountStatus, ApprovalStatus } from './auth.types';

// =============================================================================
// A. CUSTOMER DASHBOARD TYPES
// =============================================================================

export enum RentalStatus {
  PENDING_CONFIRMATION = 'PENDING_CONFIRMATION',
  ACTIVE = 'ACTIVE',
  RETURNED = 'RETURNED',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  REFUNDED = 'REFUNDED',
  FAILED = 'FAILED',
}

export interface CustomerRentalItem {
  id: string;
  rentalId: string;
  productId: string;
  productName: string;
  productImage: string;
  category: string;
  startDate: string;
  endDate: string;
  returnDeadline: string;
  rentalStatus: RentalStatus;
  paymentStatus: PaymentStatus;
  dailyRate: number;
  totalAmount: number;
  securityDeposit: number;
  deliveryAddress: string;
  extensionRequested?: boolean;
  issueReported?: string | null;
}

export interface CustomerAddress {
  id: string;
  type: 'HOME' | 'OFFICE' | 'OTHER';
  label: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface CustomerSupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  createdAt: string;
  lastReplyAt: string;
}

export interface CustomerDashboardOverview {
  totalRentals: number;
  activeRentals: number;
  pendingRequests: number;
  completedRentals: number;
  upcomingReturns: number;
  savedProductsCount: number;
  recentActivity: Array<{
    id: string;
    description: string;
    timestamp: string;
    type: 'RENTAL' | 'PAYMENT' | 'SUPPORT' | 'SECURITY';
  }>;
  activeRentalsList: CustomerRentalItem[];
}

// =============================================================================
// B. PRODUCT OWNER DASHBOARD TYPES
// =============================================================================

export enum ProductListingStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export interface OwnerProductItem {
  id: string;
  name: string;
  category: string;
  subCategory?: string;
  dailyRate: number;
  securityDeposit: number;
  minDurationDays: number;
  maxDurationDays: number;
  status: ProductListingStatus;
  images: string[];
  totalQuantity: number;
  availableQuantity: number;
  rentedQuantity: number;
  reservedQuantity: number;
  unavailableQuantity: number;
  location: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface OwnerRentalRequest {
  id: string;
  requestId: string;
  customerName: string;
  customerEmail: string;
  productName: string;
  productId: string;
  requestedDuration: string;
  startDate: string;
  endDate: string;
  rentalAmount: number;
  securityDeposit: number;
  location: string;
  requestDate: string;
  status: 'NEW' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
}

export interface OwnerEarningsSummary {
  grossRentalRevenue: number;
  platformCommission: number;
  netEarnings: number;
  pendingPayouts: number;
  completedPayouts: number;
  payoutHistory: Array<{
    id: string;
    reference: string;
    amount: number;
    status: 'COMPLETED' | 'PROCESSING' | 'PENDING';
    date: string;
    method: string;
  }>;
}

export interface OwnerDashboardOverview {
  totalListedProducts: number;
  activeListings: number;
  pendingApproval: number;
  activeRentals: number;
  newRentalRequests: number;
  totalRentalRevenue: number;
  pendingPayouts: number;
  inventorySummary: {
    totalQuantity: number;
    availableQuantity: number;
    rentedQuantity: number;
    reservedQuantity: number;
    unavailableQuantity: number;
  };
  recentRequests: OwnerRentalRequest[];
}

// =============================================================================
// C. COMMERCIAL PARTNER DASHBOARD TYPES
// =============================================================================

export enum ReferralStatus {
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  CONTACTED = 'CONTACTED',
  APPROVED = 'APPROVED',
  CONVERTED = 'CONVERTED',
  REJECTED = 'REJECTED',
}

export enum ReferralType {
  CUSTOMER = 'CUSTOMER',
  PRODUCT_OWNER = 'PRODUCT_OWNER',
  BUSINESS_LEAD = 'BUSINESS_LEAD',
}

export interface PartnerReferralItem {
  id: string;
  referenceId: string;
  name: string;
  company?: string;
  contactEmail: string;
  contactPhone: string;
  location: string;
  referralType: ReferralType;
  description: string;
  status: ReferralStatus;
  commissionEligible: boolean;
  commissionAmount: number;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  payoutStatus: 'UNPAID' | 'PROCESSING' | 'PAID';
  submittedAt: string;
  updatedAt: string;
}

export interface PartnerDashboardOverview {
  totalReferrals: number;
  newReferrals: number;
  approvedReferrals: number;
  convertedReferrals: number;
  rejectedReferrals: number;
  totalCommissionEarned: number;
  pendingCommission: number;
  paidCommission: number;
  recentReferrals: PartnerReferralItem[];
}

// =============================================================================
// D. FIELD TECHNICIAN DASHBOARD TYPES
// =============================================================================

export enum TechnicianTaskStatus {
  ASSIGNED = 'ASSIGNED',
  ACCEPTED = 'ACCEPTED',
  IN_PROGRESS = 'IN_PROGRESS',
  ON_HOLD = 'ON_HOLD',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum TechnicianTaskType {
  INSTALLATION = 'INSTALLATION',
  DELIVERY = 'DELIVERY',
  PICKUP = 'PICKUP',
  RETURN_INSPECTION = 'RETURN_INSPECTION',
  MAINTENANCE = 'MAINTENANCE',
}

export interface TechnicianTaskItem {
  id: string;
  taskId: string;
  taskType: TechnicianTaskType;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  productName: string;
  productSerial?: string;
  scheduledAt: string;
  status: TechnicianTaskStatus;
  instructions: string;
  beforeServiceImages: string[];
  afterServiceImages: string[];
  serviceNotes?: string;
  damageReported?: boolean;
  damageNotes?: string;
}

export interface TechnicianDashboardOverview {
  assignedTasks: number;
  pendingTasks: number;
  todayTasks: number;
  completedTasks: number;
  upcomingAssignments: number;
  serviceIssues: number;
  tasksList: TechnicianTaskItem[];
}

// =============================================================================
// E. JOB SEEKER DASHBOARD TYPES
// =============================================================================

export enum JobApplicationStatus {
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  SHORTLISTED = 'SHORTLISTED',
  INTERVIEW_SCHEDULED = 'INTERVIEW_SCHEDULED',
  SELECTED = 'SELECTED',
  REJECTED = 'REJECTED',
  WITHDRAWN = 'WITHDRAWN',
}

export interface JobApplicationItem {
  id: string;
  applicationId: string;
  jobTitle: string;
  department: string;
  location: string;
  applicationDate: string;
  status: JobApplicationStatus;
  lastUpdated: string;
  interviewDate?: string | null;
  notes?: string;
}

export interface JobSeekerResumeProfile {
  resumeFilename?: string;
  resumeFileUrl?: string;
  uploadedAt?: string;
  headline?: string;
  yearsOfExperience?: number;
  skills: string[];
  portfolioUrl?: string;
}

export interface JobSeekerDashboardOverview {
  totalApplications: number;
  applicationsUnderReview: number;
  shortlistedApplications: number;
  interviewInvitations: number;
  rejectedApplications: number;
  resumeProfile: JobSeekerResumeProfile;
  applicationsList: JobApplicationItem[];
}

// =============================================================================
// F. SUPER ADMIN DASHBOARD TYPES
// =============================================================================

export interface AdminUserListItem {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  status: AccountStatus;
  emailVerified: boolean;
  roles: Array<{
    name: RoleType;
    approvalStatus: ApprovalStatus;
  }>;
  /** Changes whenever the profile picture changes; absent when there is none */
  avatarVersion?: string | null;
  createdAt: string;
}

export interface AdminDashboardOverview {
  totalUsers: number;
  totalCustomers: number;
  totalProductOwners: number;
  totalPartners: number;
  totalTechnicians: number;
  totalJobSeekers: number;
  totalAdministrators: number;
  pendingRoleApprovals: number;
  pendingProductApprovals: number;
  activeRentalsCount: number;
  totalPlatformVolume: number;
  systemHealth: string;
}

export interface AdminAuditLogItem {
  id: string;
  userId?: string | null;
  userEmail?: string;
  event: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, any> | null;
  createdAt: string;
}

// =============================================================================
// G. ADMIN VIEWS OF PORTAL DATA
// =============================================================================

export interface AdminListingItem extends OwnerProductItem {
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
}

export interface AdminReferralItem extends PartnerReferralItem {
  partnerId: string;
  partnerName: string;
  partnerEmail: string;
  adminNotes?: string | null;
}

export interface AdminTaskItem extends TechnicianTaskItem {
  technicianId?: string | null;
  technicianName?: string | null;
  technicianEmail?: string | null;
  createdBy?: string | null;
  createdAt: string;
  completedAt?: string | null;
}

/** An approved field technician who can be given tasks */
export interface AdminTechnicianOption {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
}

export interface AdminJobSeekerItem {
  userId: string;
  name: string;
  email: string;
  phone?: string | null;
  approvalStatus: ApprovalStatus;
  registeredAt: string;
  profile: JobSeekerResumeProfile | null;
}

export interface AdminPortalSummary {
  pendingListings: number;
  activeListings: number;
  openReferrals: number;
  unpaidCommission: number;
  openTasks: number;
  unassignedTasks: number;
  jobSeekers: number;
}
