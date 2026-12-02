'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { dashboardService } from '../../services/dashboard.service';
import {
  DashboardLayout,
  DashboardNavGroup,
} from '../../components/dashboard/DashboardLayout';
import { DashboardStatCard } from '../../components/dashboard/DashboardStatCard';
import { PendingApprovalNotice } from '../../components/PendingApprovalNotice';
import { DashboardDataTable } from '../../components/dashboard/DashboardDataTable';
import { DashboardModal } from '../../components/dashboard/DashboardModal';
import {
  RoleType,
  ApprovalStatus,
  TechnicianDashboardOverview,
  TechnicianTaskItem,
  TechnicianTaskStatus,
  TechnicianTaskType,
  formatIndianMobile,
} from '@rental-platform/types';

export default function FieldTechnicianDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, hasRole, isRoleApproved, getRoleLandingUrl } = useAuth();
  const canAccess = hasRole(RoleType.FREELANCER) || isRoleApproved(RoleType.SUPER_ADMIN);

  const [activeTab, setActiveTab] = useState('overview');
  const [dataLoading, setDataLoading] = useState(true);

  // Data
  const [overview, setOverview] = useState<TechnicianDashboardOverview | null>(null);
  const [tasks, setTasks] = useState<TechnicianTaskItem[]>([]);

  // Task Action Modal
  const [selectedTask, setSelectedTask] = useState<TechnicianTaskItem | null>(null);
  const [newStatus, setNewStatus] = useState<TechnicianTaskStatus>(TechnicianTaskStatus.IN_PROGRESS);
  const [serviceNotes, setServiceNotes] = useState('');
  const [damageReported, setDamageReported] = useState(false);
  const [damageNotes, setDamageNotes] = useState('');
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const technicianRole = user?.roles?.find((r) => r.name === RoleType.FREELANCER);
  const isApproved = technicianRole?.approvalStatus === ApprovalStatus.APPROVED;
  // Until an administrator approves the account, the portal is replaced by a waiting screen
  const hasPortalAccess = isApproved || isRoleApproved(RoleType.SUPER_ADMIN);

  const loadTechnicianData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ovData, tasksData] = await Promise.all([
        dashboardService.getTechnicianDashboard(),
        dashboardService.getTechnicianTasks(),
      ]);
      setOverview(ovData);
      setTasks(tasksData);
    } catch (err) {
      console.error('Failed to load technician data:', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace('/login');
      } else if (!canAccess) {
        router.replace(getRoleLandingUrl(user));
      } else {
        if (hasPortalAccess) loadTechnicianData();
      }
    }
  }, [loading, isAuthenticated, canAccess, user, router, getRoleLandingUrl, loadTechnicianData, hasPortalAccess]);

  if (!loading && isAuthenticated && canAccess && !hasPortalAccess) {
    return <PendingApprovalNotice accountLabel="Field Technician" status={technicianRole?.approvalStatus} />;
  }

  if (loading || dataLoading) {
    return (
      <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              border: '3px solid #cbd5e1',
              borderTopColor: '#00337e',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 1rem',
            }}
          />
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading Field Technician Console...</p>
        </div>
      </div>
    );
  }

  // Handlers
  const handleUpdateTaskStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    try {
      await dashboardService.updateTechnicianTaskStatus(
        selectedTask.id,
        {
          status: newStatus,
          serviceNotes,
          damageReported,
          damageNotes: damageReported ? damageNotes : undefined,
        },
      );
      setSelectedTask(null);
      setServiceNotes('');
      setDamageReported(false);
      setDamageNotes('');
      setSuccessBanner(`Task ${selectedTask.taskId} updated to ${newStatus}.`);
      await loadTechnicianData();
      setTimeout(() => setSuccessBanner(null), 5000);
    } catch (err: any) {
      alert(err?.message || 'Failed to update task status');
    }
  };

  const technicianNavGroups: DashboardNavGroup[] = [
    {
      title: 'FIELD OPERATIONS',
      items: [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'my-tasks', label: 'Assigned Jobs', icon: '🔧', badge: tasks.length },
        { id: 'installation', label: 'Installation', icon: '⚙️' },
        { id: 'pickup-delivery', label: 'Pickup & Delivery', icon: '🚚' },
        { id: 'inspection', label: 'Return Inspection', icon: '🔍' },
        { id: 'work-history', label: 'Work History', icon: '📜' },
      ],
    },
    {
      title: 'ACCOUNT & DISPATCH',
      items: [
        { id: 'earnings', label: 'Earnings & Payouts', icon: '💰' },
        { id: 'availability', label: 'My Availability', icon: '⏱️', isComingSoon: true },
        { id: 'profile', label: 'My Profile', icon: '👤', href: '/account/profile' },
        { id: 'security', label: 'Account Security', icon: '🔒', href: '/account/security' },
      ],
    },
  ];

  return (
    <DashboardLayout
      roleTitle="Field Operations"
      roleBadge="Service Technician"
      navGroups={technicianNavGroups}
      activeItemId={activeTab}
      onSelectItem={(id) => setActiveTab(id)}
    >
      {/* Pending Account Review Banner */}
      {!isApproved && (
        <div
          style={{
            padding: '1rem 1.25rem',
            borderRadius: '10px',
            background: '#fffbeb',
            border: '1px solid #fde68a',
            color: '#92400e',
            fontSize: '0.875rem',
            lineHeight: 1.5,
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <span style={{ fontSize: '1.25rem' }}>ℹ️</span>
          <div>
            <strong>Field Technician Credential Review in Progress</strong>
            <div>
              Your technician certifications and regional operational radius are being reviewed by dispatch. Assigned
              work tickets will become active upon verification.
            </div>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {successBanner && (
        <div
          role="status"
          style={{
            padding: '0.85rem 1.25rem',
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '8px',
            color: '#166534',
            fontSize: '0.875rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
        >
          <span>✓</span>
          <span>{successBanner}</span>
        </div>
      )}

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div>
          {/* KPI Metrics */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem',
            }}
          >
            <DashboardStatCard
              title="Assigned Tasks"
              value={overview?.assignedTasks || 0}
              subtitle="All current assignments"
              icon="🔧"
              accentColor="#00337e"
            />
            <DashboardStatCard
              title="Pending Dispatch"
              value={overview?.pendingTasks || 0}
              subtitle="Requires acceptance"
              icon="⏳"
              accentColor="#f59e0b"
            />
            <DashboardStatCard
              title="Today's Schedule"
              value={overview?.todayTasks || 0}
              subtitle="Scheduled for execution"
              icon="📅"
              accentColor="#0a4d97"
            />
            <DashboardStatCard
              title="Completed Jobs"
              value={overview?.completedTasks || 0}
              subtitle="Successfully resolved"
              icon="✓"
              accentColor="#16a34a"
            />
            <DashboardStatCard
              title="Service Issues"
              value={overview?.serviceIssues || 0}
              subtitle="Damage / inspection notes"
              icon="⚠️"
              accentColor="#dc2626"
            />
          </div>

          {/* Quick Active Task Card */}
          <div style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#001533', marginBottom: '1rem' }}>
              Immediate Field Assignments
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
              {tasks.map((task) => (
                <div
                  key={task.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    padding: '1.25rem',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#00337e', fontFamily: 'monospace' }}>
                        {task.taskId}
                      </span>
                      <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#001533', margin: '0.15rem 0' }}>
                        {task.taskType}
                      </h4>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        Product: <strong>{task.productName}</strong>
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.68rem',
                        fontWeight: 800,
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        background: task.priority === 'HIGH' ? '#fef2f2' : '#f0f7ff',
                        color: task.priority === 'HIGH' ? '#dc2626' : '#00337e',
                        border: task.priority === 'HIGH' ? '1px solid #fecaca' : '1px solid #bae6fd',
                      }}
                    >
                      {task.priority} Priority
                    </span>
                  </div>

                  {/* Customer Information (Data isolation: only available on assigned job) */}
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.825rem' }}>
                    <div style={{ fontWeight: 600, color: '#001533', marginBottom: '0.2rem' }}>
                      📍 {task.customerAddress}
                    </div>
                    <div style={{ color: '#475569' }}>
                      Customer: {task.customerName} •{' '}
                      <a href={`tel:${task.customerPhone}`}>{formatIndianMobile(task.customerPhone)}</a>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
                      Scheduled: <strong>{new Date(task.scheduledAt).toLocaleString()}</strong>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.8rem', color: '#64748b', margin: '0 0 1rem', lineHeight: 1.45 }}>
                    <strong>Instructions:</strong> {task.instructions}
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '9999px',
                        background: task.status === 'COMPLETED' ? '#dcfce7' : '#eff6ff',
                        color: task.status === 'COMPLETED' ? '#166534' : '#00337e',
                      }}
                    >
                      {task.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTask(task);
                        setNewStatus(task.status);
                        setServiceNotes(task.serviceNotes || '');
                      }}
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: '0.78rem' }}
                    >
                      Update Job Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. TASKS & JOBS LIST */}
      {(activeTab === 'my-tasks' || activeTab === 'installation' || activeTab === 'pickup-delivery' || activeTab === 'inspection') && (
        <div>
          <DashboardDataTable<TechnicianTaskItem>
            title="Field Work Tickets"
            searchPlaceholder="Search assigned tasks..."
            searchFilterKey={(t) => `${t.taskId} ${t.productName} ${t.customerName}`}
            data={tasks}
            columns={[
              {
                key: 'task',
                header: 'Task ID & Type',
                render: (t) => (
                  <div>
                    <span style={{ fontWeight: 800, color: '#00337e', fontFamily: 'monospace' }}>{t.taskId}</span>
                    <div style={{ fontWeight: 700, color: '#001533' }}>{t.taskType}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Priority: {t.priority}</div>
                  </div>
                ),
              },
              {
                key: 'customer',
                header: 'Customer Site & Contact',
                render: (t) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#001533' }}>{t.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{t.customerAddress}</div>
                    <div style={{ fontSize: '0.72rem', color: '#00337e' }}>{formatIndianMobile(t.customerPhone)}</div>
                  </div>
                ),
              },
              {
                key: 'product',
                header: 'Equipment',
                render: (t) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{t.productName}</div>
                    {t.productSerial && <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>S/N: {t.productSerial}</div>}
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (t) => (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      background: t.status === 'COMPLETED' ? '#dcfce7' : '#eff6ff',
                      color: t.status === 'COMPLETED' ? '#166534' : '#00337e',
                    }}
                  >
                    {t.status}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Action',
                align: 'right',
                render: (t) => (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTask(t);
                      setNewStatus(t.status);
                      setServiceNotes(t.serviceNotes || '');
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '0.75rem' }}
                  >
                    Manage
                  </button>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 3. WORK HISTORY & EARNINGS */}
      {(activeTab === 'work-history' || activeTab === 'earnings') && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '2rem',
          }}
        >
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#001533', margin: '0 0 1rem' }}>
            Technician Service Payouts & Hours
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            Completed installations, return inspections, and maintenance service dispatches are credited to your
            technician wallet upon job sign-off.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div style={{ padding: '1.25rem', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
                Completed Service Jobs
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#166534', margin: '0.25rem 0' }}>
                {overview?.completedTasks || 0} Resolved
              </div>
            </div>
            <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00337e', textTransform: 'uppercase' }}>
                Total Service Earnings
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#001533', margin: '0.25rem 0' }}>
                ₹18,500
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Update Task Status */}
      {selectedTask && (
        <DashboardModal
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          title={`Update Job: ${selectedTask.taskId}`}
          subtitle={`${selectedTask.taskType} • ${selectedTask.productName}`}
        >
          <form onSubmit={handleUpdateTaskStatus}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Current Operational Status:
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as TechnicianTaskStatus)}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value={TechnicianTaskStatus.ACCEPTED}>ACCEPTED (Job Confirmed)</option>
                <option value={TechnicianTaskStatus.IN_PROGRESS}>IN_PROGRESS (On Site / En Route)</option>
                <option value={TechnicianTaskStatus.ON_HOLD}>ON_HOLD (Awaiting Access / Parts)</option>
                <option value={TechnicianTaskStatus.COMPLETED}>COMPLETED (Service Finished)</option>
              </select>
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Service Notes / Inspection Checkpoints:
              </label>
              <textarea
                value={serviceNotes}
                onChange={(e) => setServiceNotes(e.target.value)}
                placeholder="Log testing steps, serial numbers verified, and customer sign-off confirmation..."
                rows={3}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={damageReported}
                  onChange={(e) => setDamageReported(e.target.checked)}
                />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#dc2626' }}>
                  Report Equipment Damage / Missing Components
                </span>
              </label>
            </div>

            {damageReported && (
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Damage Observations & Severity:
                </label>
                <textarea
                  value={damageNotes}
                  onChange={(e) => setDamageNotes(e.target.value)}
                  placeholder="Detail visible physical damage, scratches, missing adapters..."
                  rows={2}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #fecaca' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Job Updates
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
}
