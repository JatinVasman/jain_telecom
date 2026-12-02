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
import { UserAvatar } from '../../components/UserAvatar';
import { ListingsPanel } from '../../components/dashboard/admin/ListingsPanel';
import { ReferralsPanel, ReferralChanges } from '../../components/dashboard/admin/ReferralsPanel';
import { TasksPanel, NewTask, TaskChanges } from '../../components/dashboard/admin/TasksPanel';
import { JobSeekersPanel } from '../../components/dashboard/admin/JobSeekersPanel';
import { formatRupees } from '../../components/dashboard/admin/portal-ui';
import {
  RoleType,
  ApprovalStatus,
  AccountStatus,
  AdminUserListItem,
  AdminAuditLogItem,
  EnquiryItem,
  EnquiryStatus,
  AdminPortalSummary,
  AdminListingItem,
  AdminReferralItem,
  AdminTaskItem,
  AdminTechnicianOption,
  AdminJobSeekerItem,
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
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [summary, setSummary] = useState<AdminPortalSummary | null>(null);
  const [listings, setListings] = useState<AdminListingItem[]>([]);
  const [referrals, setReferrals] = useState<AdminReferralItem[]>([]);
  const [tasks, setTasks] = useState<AdminTaskItem[]>([]);
  const [technicians, setTechnicians] = useState<AdminTechnicianOption[]>([]);
  const [jobSeekers, setJobSeekers] = useState<AdminJobSeekerItem[]>([]);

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

  // Every admin role can view; changes need the role that owns the area (the API enforces this too)
  const hasAnyRole = (...roles: RoleType[]) =>
    !!user?.roles?.some((r) => roles.includes(r.name) && r.approvalStatus === ApprovalStatus.APPROVED);
  const isManager = hasAnyRole(RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.OPERATIONS);
  const canReviewListings = isManager || hasAnyRole(RoleType.CATALOGUE_MANAGER);
  const canEditReferrals = isManager || hasAnyRole(RoleType.FINANCE);

  const loadData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [
        usersData,
        logsData,
        enquiriesData,
        summaryData,
        listingsData,
        referralsData,
        tasksData,
        techniciansData,
        jobSeekersData,
      ] = await Promise.all([
        dashboardService.getAdminUsers(),
        dashboardService.getAdminAuditLogs(),
        dashboardService.getAdminEnquiries(),
        dashboardService.getAdminPortalSummary(),
        dashboardService.getAdminListings(),
        dashboardService.getAdminReferrals(),
        dashboardService.getAdminTasks(),
        dashboardService.getAdminTechnicians(),
        dashboardService.getAdminJobSeekers(),
      ]);

      setUsers(usersData || []);
      setAuditLogs(logsData || []);
      setEnquiries(enquiriesData || []);
      setSummary(summaryData);
      setListings(listingsData || []);
      setReferrals(referralsData || []);
      setTasks(tasksData || []);
      setTechnicians(techniciansData || []);
      setJobSeekers(jobSeekersData || []);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
      alert('Some data could not be loaded. Please refresh and try again.');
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

  const refreshSummary = async () => {
    try {
      setSummary(await dashboardService.getAdminPortalSummary());
    } catch {
      // The figures refresh on the next full load
    }
  };

  const handleReviewListing = async (id: string, approved: boolean, reason?: string) => {
    try {
      const updated = await dashboardService.reviewListing(id, approved, reason);
      setListings((prev) => prev.map((l) => (l.id === id ? updated : l)));
      showFeedback(`${updated.name} ${approved ? 'approved' : 'rejected'}.`);
      await refreshSummary();
    } catch (err: any) {
      alert(err?.message || 'Failed to review listing');
      throw err;
    }
  };

  const handleSaveReferral = async (id: string, changes: ReferralChanges) => {
    try {
      const updated = await dashboardService.updateReferral(id, changes);
      setReferrals((prev) => prev.map((r) => (r.id === id ? updated : r)));
      showFeedback(`${updated.referenceId} saved.`);
      await refreshSummary();
    } catch (err: any) {
      alert(err?.message || 'Failed to update referral');
    }
  };

  const handleCreateTask = async (task: NewTask) => {
    const created = await dashboardService.createTask(task);
    setTasks((prev) => [created, ...prev]);
    showFeedback(`Task ${created.taskId} created.`);
    await refreshSummary();
  };

  const handleUpdateTask = async (id: string, changes: TaskChanges) => {
    try {
      const updated = await dashboardService.updateTask(id, changes);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      showFeedback(`Task ${updated.taskId} updated.`);
      await refreshSummary();
    } catch (err: any) {
      alert(err?.message || 'Failed to update task');
    }
  };

  const handleApproveJobSeeker = async (userId: string, name: string) => {
    try {
      await dashboardService.approveUserRole(userId, RoleType.JOB_SEEKER, ApprovalStatus.APPROVED);
      showFeedback(`Approved ${name} as a job seeker.`);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to approve candidate');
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

  const handleRejectRole = async (userId: string, roleName: RoleType, userName: string) => {
    if (!window.confirm(`Reject the ${roleName.replace(/_/g, ' ').toLowerCase()} account of ${userName}? They will be told by email.`)) {
      return;
    }
    try {
      await dashboardService.approveUserRole(userId, roleName, ApprovalStatus.REJECTED);
      showFeedback(`Rejected role "${roleName}" for ${userName}.`);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to reject role');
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
      ],
    },
    {
      title: 'PORTALS',
      items: [
        {
          id: 'listings',
          label: 'Product Listings',
          icon: '📦',
          badge: summary?.pendingListings || undefined,
        },
        {
          id: 'referrals',
          label: 'Partner Referrals',
          icon: '🤝',
          badge: summary?.openReferrals || undefined,
        },
        {
          id: 'tasks',
          label: 'Field Tasks',
          icon: '🔧',
          badge: summary?.unassignedTasks || undefined,
        },
        {
          id: 'job-seekers',
          label: 'Job Seekers',
          icon: '💼',
          badge: jobSeekers.filter((j) => j.approvalStatus === ApprovalStatus.PENDING_REVIEW).length || undefined,
        },
      ],
    },
    {
      title: 'OPERATIONS',
      items: [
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
                  Administrator
                </span>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 0.35rem', letterSpacing: '-0.02em' }}>
                  Jain Telecom — Admin Portal
                </h1>
                <p style={{ margin: 0, opacity: 0.85, fontSize: '0.95rem' }}>
                  Welcome back, {user?.name || 'Administrator'}. Here are your latest accounts and enquiries.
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
              </div>
            </div>
          </div>

          {/* Key figures */}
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
              value={pendingUsersCount}
              subtitle="Account roles awaiting review"
              icon="⏳"
              accentColor="#d97706"
            />
            <DashboardStatCard
              title="Listings to Review"
              value={summary?.pendingListings ?? 0}
              subtitle={`${summary?.activeListings ?? 0} approved and active`}
              icon="📦"
              accentColor="#7c3aed"
            />
            <DashboardStatCard
              title="Open Referrals"
              value={summary?.openReferrals ?? 0}
              subtitle={`${formatRupees(summary?.unpaidCommission ?? 0)} commission to pay`}
              icon="🤝"
              accentColor="#0891b2"
            />
            <DashboardStatCard
              title="Open Field Tasks"
              value={summary?.openTasks ?? 0}
              subtitle={`${summary?.unassignedTasks ?? 0} not assigned yet`}
              icon="🔧"
              accentColor="#15803d"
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

            </div>
          </div>
        </div>
      )}

      {activeTab === 'listings' && (
        <ListingsPanel listings={listings} canReview={canReviewListings} onReview={handleReviewListing} />
      )}

      {activeTab === 'referrals' && (
        <ReferralsPanel referrals={referrals} canEdit={canEditReferrals} onSave={handleSaveReferral} />
      )}

      {activeTab === 'tasks' && (
        <TasksPanel
          tasks={tasks}
          technicians={technicians}
          canManage={isManager}
          onCreate={handleCreateTask}
          onUpdate={handleUpdateTask}
        />
      )}

      {activeTab === 'job-seekers' && (
        <JobSeekersPanel jobSeekers={jobSeekers} canApprove={isManager} onApprove={handleApproveJobSeeker} />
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
                <option value="JOB_SEEKER">Job Seekers</option>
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
                            <UserAvatar
                              name={u.name || u.email}
                              version={u.avatarVersion}
                              owner={{ userId: u.id }}
                              size={36}
                            />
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
                              background: isPendingApproval
                                ? '#fef3c7'
                                : approvalStatus === ApprovalStatus.APPROVED
                                  ? '#dcfce7'
                                  : '#fee2e2',
                              color: isPendingApproval
                                ? '#92400e'
                                : approvalStatus === ApprovalStatus.APPROVED
                                  ? '#166534'
                                  : '#991b1b',
                            }}
                          >
                            {isPendingApproval
                              ? 'Needs Approval'
                              : approvalStatus === ApprovalStatus.APPROVED
                                ? 'Approved'
                                : approvalStatus === ApprovalStatus.REJECTED
                                  ? 'Rejected'
                                  : 'Suspended'}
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
                            {isPendingApproval && (
                              <button
                                type="button"
                                onClick={() => handleRejectRole(u.id, primaryRole as RoleType, u.name || u.email)}
                                style={{
                                  background: '#ffffff',
                                  color: '#b91c1c',
                                  border: '1px solid #fca5a5',
                                  borderRadius: '6px',
                                  padding: '0.35rem 0.65rem',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                Reject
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
