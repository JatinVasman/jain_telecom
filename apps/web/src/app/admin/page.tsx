'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { dashboardService } from '../../services/dashboard.service';
import {
  DashboardLayout,
  DashboardNavGroup,
} from '../../components/dashboard/DashboardLayout';
import { DashboardStatCard } from '../../components/dashboard/DashboardStatCard';
import { EnquiriesPanel } from '../../components/dashboard/EnquiriesPanel';
import {
  RoleType,
  ApprovalStatus,
  AccountStatus,
  AdminDashboardOverview,
  AdminUserListItem,
  OwnerProductItem,
  CustomerRentalItem,
  PartnerReferralItem,
  TechnicianTaskItem,
  AdminAuditLogItem,
  EnquiryItem,
  EnquiryStatus,
  ProductListingStatus,
} from '@rental-platform/types';

export default function SimpleAdminPortalPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [dataLoading, setDataLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Live Platform Data
  const [overview, setOverview] = useState<AdminDashboardOverview | null>(null);
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [products, setProducts] = useState<OwnerProductItem[]>([]);
  const [rentals, setRentals] = useState<CustomerRentalItem[]>([]);
  const [referrals, setReferrals] = useState<PartnerReferralItem[]>([]);
  const [tasks, setTasks] = useState<TechnicianTaskItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);

  // Check admin authorization
  const adminRoles = [
    RoleType.SUPER_ADMIN,
    RoleType.ADMIN,
    RoleType.OPERATIONS,
    RoleType.CATALOGUE_MANAGER,
    RoleType.FINANCE,
    RoleType.HR,
    RoleType.CUSTOMER_SUPPORT,
  ];

  const userAdminRole = user?.roles?.find(
    (r) => adminRoles.includes(r.name) && r.approvalStatus === ApprovalStatus.APPROVED,
  );

  const loadData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ovData, usersData, prodsData, rentalsData, refsData, tasksData, logsData, enquiriesData] =
        await Promise.all([
          dashboardService.getAdminDashboard().catch(() => null),
          dashboardService.getAdminUsers().catch(() => []),
          dashboardService.getAdminProducts().catch(() => []),
          dashboardService.getAdminRentals().catch(() => []),
          dashboardService.getAdminReferrals().catch(() => []),
          dashboardService.getAdminTasks().catch(() => []),
          dashboardService.getAdminAuditLogs().catch(() => []),
          dashboardService.getAdminEnquiries().catch(() => []),
        ]);

      setOverview(ovData);
      setUsers(usersData || []);
      setProducts(prodsData || []);
      setRentals(rentalsData || []);
      setReferrals(refsData || []);
      setTasks(tasksData || []);
      setAuditLogs(logsData || []);
      setEnquiries(enquiriesData || []);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated || !userAdminRole) {
        router.replace('/admin/login');
      } else {
        loadData();
      }
    }
  }, [loading, isAuthenticated, userAdminRole, router, loadData]);

  const showFeedback = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 4000);
  };

  // 1-Click User Status Toggle (Active / Suspended)
  const handleToggleUserStatus = async (targetUser: AdminUserListItem) => {
    const nextStatus =
      targetUser.status === AccountStatus.ACTIVE ? AccountStatus.SUSPENDED : AccountStatus.ACTIVE;
    const confirmMsg =
      nextStatus === AccountStatus.SUSPENDED
        ? `Are you sure you want to suspend account "${targetUser.name || targetUser.email}"?`
        : `Reactivate account "${targetUser.name || targetUser.email}"?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      await dashboardService.updateUserStatus(targetUser.id, nextStatus);
      showFeedback(`Updated status for ${targetUser.name || targetUser.email} to ${nextStatus}.`);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to update user status');
    }
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    try {
      const updated = await dashboardService.updateEnquiryStatus(id, status);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      showFeedback(`${updated.referenceCode} marked as ${status.toLowerCase()}.`);
    } catch (err: any) {
      alert(err?.message || 'Failed to update enquiry');
    }
  };

  // 1-Click Role Approval
  const handleApproveRole = async (userId: string, roleName: RoleType, userName: string) => {
    try {
      await dashboardService.approveUserRole(userId, roleName, ApprovalStatus.APPROVED);
      showFeedback(`Approved role "${roleName}" for ${userName}.`);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to approve role');
    }
  };

  // 1-Click Product Approval / Rejection
  const handleProductReview = async (productId: string, productName: string, approve: boolean) => {
    const reason = approve
      ? 'Approved by Administrator'
      : window.prompt('Enter reason for rejecting this product listing:', 'Does not meet catalogue guidelines');

    if (!approve && reason === null) return;

    try {
      await dashboardService.approveProduct(productId, approve, reason || undefined);
      showFeedback(`${approve ? 'Approved' : 'Rejected'} listing "${productName}".`);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to update product approval');
    }
  };

  // Filtered lists
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.phone && u.phone.includes(q));

      const matchesRole =
        roleFilter === 'ALL' || u.roles.some((r) => r.name === roleFilter);

      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  const pendingProducts = useMemo(() => {
    return products.filter((p) => p.status === ProductListingStatus.PENDING_APPROVAL);
  }, [products]);

  const pendingUsersCount = useMemo(() => {
    return users.filter((u) =>
      u.roles.some((r) => r.approvalStatus === ApprovalStatus.PENDING_REVIEW),
    ).length;
  }, [users]);

  // Clean, focused navigation
  const adminNavGroups: DashboardNavGroup[] = [
    {
      title: 'MAIN MENU',
      items: [
        { id: 'overview', label: 'Dashboard Overview', icon: '📊' },
        {
          id: 'enquiries',
          label: 'Customer Enquiries',
          icon: '📨',
          badge: enquiries.filter((e) => e.status === 'NEW').length || undefined,
        },
        { id: 'users', label: 'Users & Accounts', icon: '👥', badge: users.length },
        {
          id: 'product-approvals',
          label: 'Product Approvals',
          icon: '📦',
          badge: pendingProducts.length > 0 ? pendingProducts.length : undefined,
        },
        { id: 'rentals', label: 'Active Rentals', icon: '🛒', badge: rentals.length },
      ],
    },
    {
      title: 'OPERATIONS',
      items: [
        { id: 'referrals', label: 'Partner Leads', icon: '🤝', badge: referrals.length },
        { id: 'tasks', label: 'Field Tasks', icon: '🔧', badge: tasks.length },
        { id: 'audit-logs', label: 'Activity Log', icon: '📜' },
      ],
    },
  ];

  if (loading || dataLoading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              border: '3px solid #e2e8f0',
              borderTopColor: '#00337e',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 1rem',
            }}
          />
          <p style={{ color: '#475569', fontSize: '0.95rem', fontWeight: 500 }}>
            Loading Admin Panel...
          </p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      roleTitle="Platform Admin"
      roleBadge="Administrator"
      navGroups={adminNavGroups}
      activeItemId={activeTab}
      onSelectItem={(id) => {
        setActiveTab(id);
        setSearchQuery('');
      }}
      actions={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={loadData}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              fontSize: '0.825rem',
              fontWeight: 600,
              color: '#1e293b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <span>🔄</span> Refresh
          </button>
          <button
            type="button"
            onClick={() => logout()}
            style={{
              padding: '0.5rem 0.9rem',
              borderRadius: '8px',
              background: '#fee2e2',
              border: '1px solid #fecaca',
              fontSize: '0.825rem',
              fontWeight: 600,
              color: '#991b1b',
              cursor: 'pointer',
            }}
          >
            Sign Out
          </button>
        </div>
      }
    >
      {/* Toast Notification */}
      {actionMessage && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '2rem',
            right: '2rem',
            background: '#001533',
            color: '#ffffff',
            padding: '0.85rem 1.35rem',
            borderRadius: '10px',
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
            zIndex: 1000,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            animation: 'fadeIn 0.2s ease-in',
          }}
        >
          <span>✓</span>
          <span>{actionMessage}</span>
        </div>
      )}

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div>
          {/* Welcome Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #001f4d 0%, #00337e 100%)',
              color: '#ffffff',
              borderRadius: '16px',
              padding: '2rem 2.25rem',
              marginBottom: '2rem',
              boxShadow: '0 4px 20px rgba(0, 31, 77, 0.15)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    background: 'rgba(255,255,255,0.15)',
                    padding: '0.2rem 0.65rem',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '0.5rem',
                  }}
                >
                  🟢 System Online &amp; Healthy
                </span>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>
                  Jain Solutions — Admin Portal
                </h1>
                <p style={{ margin: 0, opacity: 0.85, fontSize: '0.95rem' }}>
                  Welcome back, {user?.name || 'Administrator'}. Here is your live rental marketplace summary.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  style={{
                    background: '#ffffff',
                    color: '#00337e',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.65rem 1.15rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Manage Users ({users.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('product-approvals')}
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    color: '#ffffff',
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: '8px',
                    padding: '0.65rem 1.15rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Review Listings ({pendingProducts.length})
                </button>
              </div>
            </div>
          </div>

          {/* 4 Core Business KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: '1.25rem',
              marginBottom: '2rem',
            }}
          >
            <DashboardStatCard
              title="Registered Users"
              value={users.length}
              subtitle="Total accounts in system"
              icon="👥"
              accentColor="#00337e"
            />
            <DashboardStatCard
              title="Needs Approval"
              value={pendingProducts.length + pendingUsersCount}
              subtitle={`${pendingProducts.length} listings, ${pendingUsersCount} roles`}
              icon="⏳"
              accentColor="#d97706"
            />
            <DashboardStatCard
              title="Active Rentals"
              value={rentals.filter((r) => r.rentalStatus === 'ACTIVE').length}
              subtitle="Equipment currently on rent"
              icon="🛒"
              accentColor="#059669"
            />
            <DashboardStatCard
              title="Total Business Volume"
              value={`₹${(overview?.totalPlatformVolume || 0).toLocaleString('en-IN')}`}
              subtitle="Gross rental bookings"
              icon="💰"
              accentColor="#2563eb"
            />
          </div>

          {/* Direct Navigation Cards */}
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#001533', margin: '0 0 1rem' }}>
              Quick Management Shortcuts
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              <div
                onClick={() => setActiveTab('users')}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>👥</div>
                <div style={{ fontWeight: 700, color: '#001533', fontSize: '1rem', marginBottom: '0.25rem' }}>
                  Users &amp; Permissions
                </div>
                <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 0.75rem', lineHeight: 1.4 }}>
                  View all registered customers, product vendors, technicians, and partners. Activate or suspend accounts.
                </p>
                <span style={{ fontSize: '0.825rem', fontWeight: 700, color: '#00337e' }}>
                  Open Users Directory →
                </span>
              </div>

              <div
                onClick={() => setActiveTab('product-approvals')}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>📦</div>
                <div style={{ fontWeight: 700, color: '#001533', fontSize: '1rem', marginBottom: '0.25rem' }}>
                  Product Approvals
                </div>
                <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 0.75rem', lineHeight: 1.4 }}>
                  Review equipment submitted by vendors. Approve listings before they appear in customer marketplace search.
                </p>
                <span style={{ fontSize: '0.825rem', fontWeight: 700, color: '#00337e' }}>
                  {pendingProducts.length > 0 ? `Review ${pendingProducts.length} Pending →` : 'View Listings →'}
                </span>
              </div>

              <div
                onClick={() => setActiveTab('rentals')}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>🛒</div>
                <div style={{ fontWeight: 700, color: '#001533', fontSize: '1rem', marginBottom: '0.25rem' }}>
                  Active Rentals &amp; Orders
                </div>
                <p style={{ color: '#64748b', fontSize: '0.85rem', margin: '0 0 0.75rem', lineHeight: 1.4 }}>
                  Monitor ongoing rentals, customer details, delivery schedules, return dates, and payment status.
                </p>
                <span style={{ fontSize: '0.825rem', fontWeight: 700, color: '#00337e' }}>
                  Track Rentals →
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. USERS TAB */}
      {activeTab === 'enquiries' && (
        <EnquiriesPanel enquiries={enquiries} onStatusChange={handleEnquiryStatus} />
      )}

      {activeTab === 'users' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
                Platform Users &amp; Accounts
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                Manage all registered customers, equipment owners, technicians, and partners.
              </p>
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#00337e', background: '#f0f7ff', padding: '0.35rem 0.75rem', borderRadius: '6px' }}>
              Total Accounts: {users.length}
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
              <input
                type="text"
                placeholder="Search user by name, email, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.875rem',
                  outline: 'none',
                }}
              />
            </div>
            <div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.875rem',
                  background: '#ffffff',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                <option value="ALL">All Roles</option>
                <option value="CUSTOMER">Customers</option>
                <option value="PRODUCT_OWNER">Equipment Owners</option>
                <option value="PARTNER">Commercial Partners</option>
                <option value="FREELANCER">Field Technicians</option>
                <option value="SUPER_ADMIN">Administrators</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.85rem 1rem' }}>User Profile</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Role</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Approval</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '3rem 1rem', textAlign: 'center', color: '#64748b' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔍</div>
                      <div style={{ fontWeight: 600 }}>No users found matching your search.</div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const primaryRole = u.roles[0]?.name || 'CUSTOMER';
                    const approvalStatus = u.roles[0]?.approvalStatus || ApprovalStatus.APPROVED;
                    const isPendingApproval = approvalStatus === ApprovalStatus.PENDING_REVIEW;
                    const isActive = u.status === AccountStatus.ACTIVE;

                    return (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        {/* User Profile */}
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div
                              style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '50%',
                                background: '#00337e',
                                color: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.85rem',
                              }}
                            >
                              {(u.name || u.email).substring(0, 2).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: '#001533' }}>{u.name || 'Registered User'}</div>
                              <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{u.email}</div>
                              {u.phone && <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>{u.phone}</div>}
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background: '#f1f5f9',
                              color: '#334155',
                            }}
                          >
                            {primaryRole.replace('_', ' ')}
                          </span>
                        </td>

                        {/* Approval */}
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background: isPendingApproval ? '#fef3c7' : '#dcfce7',
                              color: isPendingApproval ? '#92400e' : '#166534',
                            }}
                          >
                            {isPendingApproval ? 'Needs Approval' : 'Approved'}
                          </span>
                        </td>

                        {/* Status */}
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              background: isActive ? '#f0fdf4' : '#fef2f2',
                              color: isActive ? '#15803d' : '#b91c1c',
                              border: `1px solid ${isActive ? '#bbf7d0' : '#fecaca'}`,
                            }}
                          >
                            {isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                            {isPendingApproval && (
                              <button
                                type="button"
                                onClick={() => handleApproveRole(u.id, primaryRole as RoleType, u.name || u.email)}
                                style={{
                                  background: '#15803d',
                                  color: '#ffffff',
                                  border: 'none',
                                  borderRadius: '6px',
                                  padding: '0.35rem 0.65rem',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                ✓ Approve Role
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleToggleUserStatus(u)}
                              style={{
                                background: isActive ? '#ffffff' : '#f0fdf4',
                                color: isActive ? '#dc2626' : '#15803d',
                                border: `1px solid ${isActive ? '#fca5a5' : '#86efac'}`,
                                borderRadius: '6px',
                                padding: '0.35rem 0.65rem',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              {isActive ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. PRODUCT APPROVALS TAB */}
      {activeTab === 'product-approvals' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
                Equipment Listings &amp; Approvals
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                Review equipment submitted by vendors. Approved products are instantly live for customer rental.
              </p>
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '0.35rem 0.75rem', borderRadius: '6px' }}>
              Pending Review: {pendingProducts.length}
            </div>
          </div>

          {products.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '3.5rem 2rem',
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>✨</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#001533', margin: '0 0 0.5rem' }}>
                All Caught Up!
              </h3>
              <p style={{ margin: 0, maxWidth: '420px', marginInline: 'auto', fontSize: '0.9rem', lineHeight: 1.5 }}>
                No equipment listings are waiting for approval right now. When vendors submit new equipment, they will appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
              {products.map((p) => {
                const isPending = p.status === ProductListingStatus.PENDING_APPROVAL;
                return (
                  <div
                    key={p.id}
                    style={{
                      background: '#ffffff',
                      border: `1px solid ${isPending ? '#fcd34d' : '#e2e8f0'}`,
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: isPending ? '0 4px 12px rgba(245, 158, 11, 0.1)' : 'none',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    {/* Header with image */}
                    <div style={{ height: '140px', background: '#f1f5f9', position: 'relative' }}>
                      {p.images && p.images[0] ? (
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
                          📦
                        </div>
                      )}
                      <span
                        style={{
                          position: 'absolute',
                          top: '10px',
                          right: '10px',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.725rem',
                          fontWeight: 700,
                          background: isPending ? '#f59e0b' : '#10b981',
                          color: '#ffffff',
                        }}
                      >
                        {isPending ? 'Pending Review' : 'Active Listing'}
                      </span>
                    </div>

                    {/* Details */}
                    <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00337e', textTransform: 'uppercase', marginBottom: '0.25rem' }}>
                        {p.category}
                      </div>
                      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#001533', margin: '0 0 0.75rem' }}>
                        {p.name}
                      </h3>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem', fontSize: '0.85rem' }}>
                        <div style={{ background: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Daily Rate</div>
                          <div style={{ fontWeight: 700, color: '#001533' }}>₹{p.dailyRate.toLocaleString('en-IN')}/day</div>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
                          <div style={{ fontSize: '0.7rem', color: '#64748b' }}>Deposit</div>
                          <div style={{ fontWeight: 700, color: '#001533' }}>₹{p.securityDeposit.toLocaleString('en-IN')}</div>
                        </div>
                      </div>

                      {p.location && (
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '1rem' }}>
                          📍 {p.location}
                        </div>
                      )}

                      {/* Approval Actions */}
                      <div style={{ marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '0.5rem' }}>
                        {isPending ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleProductReview(p.id, p.name, true)}
                              style={{
                                flex: 1,
                                background: '#15803d',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '0.6rem',
                                fontSize: '0.825rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              ✓ Approve Listing
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProductReview(p.id, p.name, false)}
                              style={{
                                background: '#fee2e2',
                                color: '#b91c1c',
                                border: '1px solid #fecaca',
                                borderRadius: '6px',
                                padding: '0.6rem 0.9rem',
                                fontSize: '0.825rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              ✕ Reject
                            </button>
                          </>
                        ) : (
                          <div style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span>✓</span> Available in customer store
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. RENTALS TAB */}
      {activeTab === 'rentals' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
                Customer Rentals &amp; Bookings
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                Track equipment dispatches, active rental agreements, and return deadlines.
              </p>
            </div>
            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#00337e', background: '#f0f7ff', padding: '0.35rem 0.75rem', borderRadius: '6px' }}>
              Total Orders: {rentals.length}
            </div>
          </div>

          {rentals.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '3.5rem 2rem',
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🛒</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#001533', margin: '0 0 0.5rem' }}>
                No Active Rentals Yet
              </h3>
              <p style={{ margin: 0, maxWidth: '420px', marginInline: 'auto', fontSize: '0.9rem', lineHeight: 1.5 }}>
                When customers book equipment on Jain Solutions, their orders and rental dates will appear here for management.
              </p>
            </div>
          ) : (
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.85rem 1rem' }}>Order ID</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Equipment</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Rental Period</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Total Fee</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rentals.map((r) => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#00337e' }}>
                        {r.rentalId}
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: 600, color: '#001533' }}>{r.productName}</div>
                        <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{r.category}</div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.825rem', color: '#334155' }}>
                        {new Date(r.startDate).toLocaleDateString()} &rarr; {new Date(r.endDate).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#001533' }}>
                        ₹{r.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '4px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: r.rentalStatus === 'ACTIVE' ? '#dcfce7' : '#f1f5f9',
                            color: r.rentalStatus === 'ACTIVE' ? '#166534' : '#475569',
                          }}
                        >
                          {r.rentalStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 5. PARTNER REFERRALS TAB */}
      {activeTab === 'referrals' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
                Commercial Partner Leads
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                Enterprise and vendor referral leads submitted by commercial affiliates.
              </p>
            </div>
          </div>

          {referrals.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '3.5rem 2rem',
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🤝</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#001533', margin: '0 0 0.5rem' }}>
                No Partner Referrals Yet
              </h3>
              <p style={{ margin: 0, maxWidth: '420px', marginInline: 'auto', fontSize: '0.9rem', lineHeight: 1.5 }}>
                When commercial partners submit client leads, they will appear here with contact information.
              </p>
            </div>
          ) : (
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.85rem 1rem' }}>Client / Company</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Contact</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Location</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Lead Type</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map((ref) => (
                    <tr key={ref.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#001533' }}>
                        {ref.name}
                        {ref.company && <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 400 }}>{ref.company}</div>}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontSize: '0.825rem' }}>
                        <div>{ref.contactEmail}</div>
                        <div style={{ color: '#64748b' }}>{ref.contactPhone}</div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: '#64748b' }}>{ref.location || '—'}</td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{ref.referralType}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span style={{ padding: '0.2rem 0.55rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, background: '#f1f5f9', color: '#334155' }}>
                          {ref.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 6. TECHNICIAN TASKS TAB */}
      {activeTab === 'tasks' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
                Field &amp; Service Work Orders
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                Equipment delivery, installation, and on-site maintenance dispatches.
              </p>
            </div>
          </div>

          {tasks.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                padding: '3.5rem 2rem',
                textAlign: 'center',
                color: '#64748b',
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🔧</div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#001533', margin: '0 0 0.5rem' }}>
                No Field Tasks Scheduled
              </h3>
              <p style={{ margin: 0, maxWidth: '420px', marginInline: 'auto', fontSize: '0.9rem', lineHeight: 1.5 }}>
                Delivery, installation, and inspection tasks assigned to technicians will show up here.
              </p>
            </div>
          ) : (
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}>
                    <th style={{ padding: '0.85rem 1rem' }}>Task ID</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Service Type</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Customer &amp; Location</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Equipment</th>
                    <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((tsk) => (
                    <tr key={tsk.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#00337e' }}>
                        {tsk.taskId}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{tsk.taskType}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: 600, color: '#001533' }}>{tsk.customerName}</div>
                        <div style={{ color: '#64748b', fontSize: '0.8rem' }}>{tsk.customerAddress}</div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: '#001533' }}>{tsk.productName}</td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span style={{ padding: '0.2rem 0.55rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, background: '#f1f5f9', color: '#334155' }}>
                          {tsk.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 7. ACTIVITY LOG TAB */}
      {activeTab === 'audit-logs' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
                Platform Activity &amp; Governance
              </h2>
              <p style={{ color: '#64748b', fontSize: '0.875rem', margin: 0 }}>
                Recent administrative actions and security records.
              </p>
            </div>
          </div>

          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.25rem' }}>
            {auditLogs.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', margin: '2rem 0' }}>
                No recent admin activity recorded.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    style={{
                      padding: '0.85rem 1rem',
                      borderRadius: '8px',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.85rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#001533', marginBottom: '0.2rem' }}>
                        {log.event.replace(/_/g, ' ')}
                      </div>
                      <div style={{ color: '#64748b', fontSize: '0.8rem' }}>
                        By: <strong>{log.userEmail || (log.metadata?.performedBy as string) || 'System'}</strong>
                      </div>
                    </div>
                    <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
