import {
  CustomerDashboardOverview,
  CustomerRentalItem,
  CustomerAddress,
  OwnerDashboardOverview,
  OwnerProductItem,
  OwnerRentalRequest,
  OwnerEarningsSummary,
  ProductListingStatus,
  PartnerDashboardOverview,
  PartnerReferralItem,
  ReferralType,
  TechnicianDashboardOverview,
  TechnicianTaskItem,
  TechnicianTaskStatus,
  JobSeekerDashboardOverview,
  JobApplicationItem,
  JobSeekerResumeProfile,
  AdminDashboardOverview,
  AdminUserListItem,
  AdminAuditLogItem,
  AccountStatus,
  ApprovalStatus,
  RoleType,
  EnquiryItem,
  EnquiryStatus,
  AdminPortalSummary,
  AdminListingItem,
  AdminReferralItem,
  AdminTaskItem,
  AdminTechnicianOption,
  AdminJobSeekerItem,
  ReferralStatus,
  TechnicianTaskType,
} from '@rental-platform/types';
import { request } from '../lib/http';

class DashboardService {
  private request<T>(path: string, options: RequestInit = {}): Promise<T> {
    return request<T>(path, options);
  }

  // ==========================================
  // CUSTOMER DASHBOARD
  // ==========================================
  async getCustomerDashboard(): Promise<CustomerDashboardOverview> {
    return this.request<CustomerDashboardOverview>('/customer/dashboard');
  }

  async getCustomerRentals(status?: 'active' | 'history'): Promise<CustomerRentalItem[]> {
    const q = status ? `?status=${status}` : '';
    return this.request<CustomerRentalItem[]>(`/customer/rentals${q}`);
  }

  async getCustomerAddresses(): Promise<CustomerAddress[]> {
    return this.request<CustomerAddress[]>('/customer/addresses');
  }

  async addCustomerAddress(address: Partial<CustomerAddress>): Promise<CustomerAddress> {
    return this.request<CustomerAddress>('/customer/addresses', {
      method: 'POST',
      body: JSON.stringify(address),
    });
  }

  async requestRentalExtension(rentalId: string, days: number): Promise<{ success: boolean; message: string }> {
    return this.request(`/customer/rentals/${encodeURIComponent(rentalId)}/extension`, {
      method: 'POST',
      body: JSON.stringify({ days }),
    });
  }

  async reportRentalIssue(rentalId: string, issue: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/customer/rentals/${encodeURIComponent(rentalId)}/issue`, {
      method: 'POST',
      body: JSON.stringify({ issue }),
    });
  }

  // ==========================================
  // PRODUCT OWNER DASHBOARD
  // ==========================================
  async getOwnerDashboard(): Promise<OwnerDashboardOverview> {
    return this.request<OwnerDashboardOverview>('/owner/dashboard');
  }

  async getOwnerProducts(): Promise<OwnerProductItem[]> {
    return this.request<OwnerProductItem[]>('/owner/products');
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
  }): Promise<OwnerProductItem> {
    return this.request<OwnerProductItem>('/owner/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateProductStatus(productId: string, status: ProductListingStatus): Promise<OwnerProductItem> {
    return this.request<OwnerProductItem>(`/owner/products/${encodeURIComponent(productId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async getOwnerRentalRequests(): Promise<OwnerRentalRequest[]> {
    return this.request<OwnerRentalRequest[]>('/owner/rental-requests');
  }

  async updateRentalRequestStatus(requestId: string, status: 'ACCEPTED' | 'REJECTED'): Promise<OwnerRentalRequest> {
    return this.request<OwnerRentalRequest>(`/owner/rental-requests/${encodeURIComponent(requestId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async getOwnerEarnings(): Promise<OwnerEarningsSummary> {
    return this.request<OwnerEarningsSummary>('/owner/earnings');
  }

  // ==========================================
  // COMMERCIAL PARTNER DASHBOARD
  // ==========================================
  async getPartnerDashboard(): Promise<PartnerDashboardOverview> {
    return this.request<PartnerDashboardOverview>('/partner/dashboard');
  }

  async getPartnerReferrals(): Promise<PartnerReferralItem[]> {
    return this.request<PartnerReferralItem[]>('/partner/referrals');
  }

  async submitPartnerReferral(data: {
    name: string;
    company?: string;
    contactEmail: string;
    contactPhone: string;
    location: string;
    referralType: ReferralType;
    description: string;
  }): Promise<PartnerReferralItem> {
    return this.request<PartnerReferralItem>('/partner/referrals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==========================================
  // FIELD TECHNICIAN DASHBOARD
  // ==========================================
  async getTechnicianDashboard(): Promise<TechnicianDashboardOverview> {
    return this.request<TechnicianDashboardOverview>('/technician/dashboard');
  }

  async getTechnicianTasks(): Promise<TechnicianTaskItem[]> {
    return this.request<TechnicianTaskItem[]>('/technician/tasks');
  }

  async updateTechnicianTaskStatus(
    taskId: string,
    data: {
      status: TechnicianTaskStatus;
      serviceNotes?: string;
      damageReported?: boolean;
      damageNotes?: string;
    },
  ): Promise<TechnicianTaskItem> {
    return this.request<TechnicianTaskItem>(`/technician/tasks/${encodeURIComponent(taskId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async uploadTaskProof(
    taskId: string,
    type: 'before' | 'after',
    imageUrl: string,
  ): Promise<TechnicianTaskItem> {
    return this.request<TechnicianTaskItem>(`/technician/tasks/${encodeURIComponent(taskId)}/images`, {
      method: 'POST',
      body: JSON.stringify({ type, imageUrl }),
    });
  }

  // ==========================================
  // JOB SEEKER DASHBOARD
  // ==========================================
  async getJobSeekerDashboard(): Promise<JobSeekerDashboardOverview> {
    return this.request<JobSeekerDashboardOverview>('/job-seeker/dashboard');
  }

  async getJobApplications(): Promise<JobApplicationItem[]> {
    return this.request<JobApplicationItem[]>('/job-seeker/applications');
  }

  async updateResumeProfile(data: Partial<JobSeekerResumeProfile>): Promise<JobSeekerResumeProfile> {
    return this.request<JobSeekerResumeProfile>('/job-seeker/resume', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // ==========================================
  // SUPER ADMIN DASHBOARD
  // ==========================================
  async getAdminDashboard(): Promise<AdminDashboardOverview> {
    return this.request<AdminDashboardOverview>('/admin/dashboard');
  }

  async getAdminUsers(params?: { search?: string; role?: string; status?: string }): Promise<AdminUserListItem[]> {
    const query = new URLSearchParams();
    if (params?.search) query.append('search', params.search);
    if (params?.role) query.append('role', params.role);
    if (params?.status) query.append('status', params.status);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<AdminUserListItem[]>(`/admin/users${qs}`);
  }

  async updateUserStatus(userId: string, status: AccountStatus): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async approveUserRole(
    userId: string,
    role: RoleType,
    approvalStatus: ApprovalStatus,
  ): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(
      `/admin/users/${encodeURIComponent(userId)}/roles/${encodeURIComponent(role)}/approval`,
      {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      },
    );
  }

  // ── Portal data (listings, referrals, field tasks, job seekers) ──
  async getAdminPortalSummary(): Promise<AdminPortalSummary> {
    return this.request<AdminPortalSummary>('/admin/portal-summary');
  }

  async getAdminListings(): Promise<AdminListingItem[]> {
    return this.request<AdminListingItem[]>('/admin/listings');
  }

  async reviewListing(listingId: string, approved: boolean, reason?: string): Promise<AdminListingItem> {
    return this.request<AdminListingItem>(`/admin/listings/${encodeURIComponent(listingId)}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ approved, reason }),
    });
  }

  async getAdminReferrals(): Promise<AdminReferralItem[]> {
    return this.request<AdminReferralItem[]>('/admin/referrals');
  }

  async updateReferral(
    referralId: string,
    changes: {
      status?: ReferralStatus;
      commissionAmount?: number;
      payoutStatus?: 'UNPAID' | 'PROCESSING' | 'PAID';
      adminNotes?: string;
    },
  ): Promise<AdminReferralItem> {
    return this.request<AdminReferralItem>(`/admin/referrals/${encodeURIComponent(referralId)}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    });
  }

  async getAdminTasks(): Promise<AdminTaskItem[]> {
    return this.request<AdminTaskItem[]>('/admin/tasks');
  }

  async getAdminTechnicians(): Promise<AdminTechnicianOption[]> {
    return this.request<AdminTechnicianOption[]>('/admin/technicians');
  }

  async createTask(task: {
    taskType: TechnicianTaskType;
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    productName: string;
    productSerial?: string;
    scheduledAt: string;
    instructions: string;
    technicianId?: string;
  }): Promise<AdminTaskItem> {
    return this.request<AdminTaskItem>('/admin/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  async updateTask(
    taskId: string,
    changes: {
      technicianId?: string | null;
      status?: TechnicianTaskStatus.ASSIGNED | TechnicianTaskStatus.CANCELLED;
      scheduledAt?: string;
    },
  ): Promise<AdminTaskItem> {
    return this.request<AdminTaskItem>(`/admin/tasks/${encodeURIComponent(taskId)}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    });
  }

  async getAdminJobSeekers(): Promise<AdminJobSeekerItem[]> {
    return this.request<AdminJobSeekerItem[]>('/admin/job-seekers');
  }

  async getAdminEnquiries(): Promise<EnquiryItem[]> {
    return this.request<EnquiryItem[]>('/admin/enquiries');
  }

  async updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<EnquiryItem> {
    return this.request<EnquiryItem>(`/admin/enquiries/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async getAdminAuditLogs(): Promise<AdminAuditLogItem[]> {
    return this.request<AdminAuditLogItem[]>('/admin/audit-logs');
  }
}

export const dashboardService = new DashboardService();
