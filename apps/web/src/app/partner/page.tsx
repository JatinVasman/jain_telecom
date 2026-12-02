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
  PartnerDashboardOverview,
  PartnerReferralItem,
  ReferralStatus,
  ReferralType,
  INDIAN_MOBILE_ERROR,
  formatIndianMobile,
  normalizeIndianMobile,
} from '@rental-platform/types';

export default function CommercialPartnerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, hasRole, isRoleApproved, getRoleLandingUrl } = useAuth();
  const canAccess = hasRole(RoleType.PARTNER) || isRoleApproved(RoleType.SUPER_ADMIN);

  const [activeTab, setActiveTab] = useState('overview');
  const [dataLoading, setDataLoading] = useState(true);

  // Data
  const [overview, setOverview] = useState<PartnerDashboardOverview | null>(null);
  const [referrals, setReferrals] = useState<PartnerReferralItem[]>([]);

  // Modals & Forms
  const [isSubmitLeadOpen, setIsSubmitLeadOpen] = useState(false);
  const [newLead, setNewLead] = useState({
    name: '',
    company: '',
    contactEmail: '',
    contactPhone: '',
    location: 'Mumbai',
    referralType: ReferralType.BUSINESS_LEAD,
    description: '',
  });
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const partnerRole = user?.roles?.find((r) => r.name === RoleType.PARTNER);
  const isApproved = partnerRole?.approvalStatus === ApprovalStatus.APPROVED;
  // Until an administrator approves the account, the portal is replaced by a waiting screen
  const hasPortalAccess = isApproved || isRoleApproved(RoleType.SUPER_ADMIN);

  const loadPartnerData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ovData, refsData] = await Promise.all([
        dashboardService.getPartnerDashboard(),
        dashboardService.getPartnerReferrals(),
      ]);
      setOverview(ovData);
      setReferrals(refsData);
    } catch (err) {
      console.error('Failed to load partner data:', err);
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
        if (hasPortalAccess) loadPartnerData();
      }
    }
  }, [loading, isAuthenticated, canAccess, user, router, getRoleLandingUrl, loadPartnerData, hasPortalAccess]);

  if (!loading && isAuthenticated && canAccess && !hasPortalAccess) {
    return <PendingApprovalNotice accountLabel="Commercial Partner" status={partnerRole?.approvalStatus} />;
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
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading Partner Portal...</p>
        </div>
      </div>
    );
  }

  // Handlers
  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name.trim() || !newLead.contactEmail.trim()) {
      alert('Name and contact email are required.');
      return;
    }
    const contactPhone = normalizeIndianMobile(newLead.contactPhone);
    if (!contactPhone) {
      alert(`Contact mobile: ${INDIAN_MOBILE_ERROR}`);
      return;
    }
    if (!newLead.location.trim() || !newLead.description.trim()) {
      alert('Please add the location and describe the requirement.');
      return;
    }
    try {
      await dashboardService.submitPartnerReferral({ ...newLead, contactPhone });
      setIsSubmitLeadOpen(false);
      setNewLead({
        name: '',
        company: '',
        contactEmail: '',
        contactPhone: '',
        location: 'Mumbai',
        referralType: ReferralType.BUSINESS_LEAD,
        description: '',
      });
      setSuccessBanner(
        'Lead submitted successfully! Our enterprise partnerships team will contact the lead and record tracking updates.',
      );
      await loadPartnerData();
      setTimeout(() => setSuccessBanner(null), 6000);
    } catch (err: any) {
      alert(err?.message || 'Failed to submit referral lead');
    }
  };

  const partnerNavGroups: DashboardNavGroup[] = [
    {
      title: 'COMMERCIAL AFFILIATE',
      items: [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'referrals', label: 'Referrals & Leads', icon: '🤝', badge: referrals.length },
        { id: 'submit-lead', label: 'Submit New Lead', icon: '➕' },
        { id: 'commissions', label: 'Commission Ledger', icon: '💰' },
        { id: 'payouts', label: 'Payout Statements', icon: '🏦' },
        { id: 'performance', label: 'Performance Reports', icon: '📈', isComingSoon: true },
      ],
    },
    {
      title: 'ACCOUNT',
      items: [
        { id: 'profile', label: 'Partner Profile', icon: '🏢', href: '/account/profile' },
        { id: 'security', label: 'Account Security', icon: '🔒', href: '/account/security' },
      ],
    },
  ];

  return (
    <DashboardLayout
      roleTitle="Commercial Partner Portal"
      roleBadge="Business Affiliate"
      navGroups={partnerNavGroups}
      activeItemId={activeTab}
      onSelectItem={(id) => {
        if (id === 'submit-lead') {
          setIsSubmitLeadOpen(true);
        } else {
          setActiveTab(id);
        }
      }}
      actions={
        <button
          type="button"
          onClick={() => setIsSubmitLeadOpen(true)}
          className="btn btn-primary btn-sm"
        >
          + Submit New Referral Lead
        </button>
      }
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
            <strong>Commercial Partner Review: Active Verification Stage</strong>
            <div>
              Your affiliate contract is undergoing standard compliance processing. You can submit potential referral
              leads below; commissions activate as accounts are verified.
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
              title="Total Referrals"
              value={overview?.totalReferrals || 0}
              subtitle="All registered leads"
              icon="🤝"
              accentColor="#00337e"
            />
            <DashboardStatCard
              title="Approved Leads"
              value={overview?.approvedReferrals || 0}
              subtitle="Eligible for payouts"
              icon="✓"
              accentColor="#16a34a"
            />
            <DashboardStatCard
              title="Under Review"
              value={overview?.newReferrals || 0}
              subtitle="Pending review"
              icon="⏳"
              accentColor="#f59e0b"
            />
            <DashboardStatCard
              title="Earned Commission"
              value={`₹${(overview?.totalCommissionEarned || 0).toLocaleString()}`}
              subtitle="Lifetime earnings"
              icon="💰"
              accentColor="#059669"
            />
            <DashboardStatCard
              title="Pending Commission"
              value={`₹${(overview?.pendingCommission || 0).toLocaleString()}`}
              subtitle="Awaiting next cycle"
              icon="⏳"
              accentColor="#d97706"
            />
            <DashboardStatCard
              title="Paid Commission"
              value={`₹${(overview?.paidCommission || 0).toLocaleString()}`}
              subtitle="Settled to bank"
              icon="🏦"
              accentColor="#0a4d97"
            />
          </div>

          {/* Quick Lead Referral Section */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1.5rem',
              marginBottom: '2rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#001533', margin: 0 }}>
                Recent Referral Activity
              </h3>
              <button
                type="button"
                onClick={() => setIsSubmitLeadOpen(true)}
                className="btn btn-primary btn-sm"
              >
                + Submit Referral
              </button>
            </div>
            <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Refer enterprise clients looking for heavy equipment, fleet product owners wishing to list equipment, or
              long-term infrastructure sites.
            </p>
          </div>
        </div>
      )}

      {/* 2. REFERRALS & LEADS TAB */}
      {(activeTab === 'referrals' || activeTab === 'overview') && (
        <div>
          <DashboardDataTable<PartnerReferralItem>
            title="My Submitted Referrals"
            searchPlaceholder="Search referrals..."
            searchFilterKey={(r) => `${r.name} ${r.company || ''} ${r.referenceId}`}
            data={referrals}
            actionButton={
              <button
                type="button"
                onClick={() => setIsSubmitLeadOpen(true)}
                className="btn btn-primary btn-sm"
              >
                + New Referral Lead
              </button>
            }
            columns={[
              {
                key: 'name',
                header: 'Lead Name & Company',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#001533' }}>{r.name}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {r.company ? `${r.company} • ` : ''}Ref: <span style={{ fontFamily: 'monospace' }}>{r.referenceId}</span>
                    </div>
                  </div>
                ),
              },
              {
                key: 'contact',
                header: 'Contact Details',
                render: (r) => (
                  <div style={{ fontSize: '0.8rem' }}>
                    <div style={{ color: '#00337e' }}>{r.contactEmail}</div>
                    <div style={{ color: '#64748b' }}>{formatIndianMobile(r.contactPhone)} • {r.location}</div>
                  </div>
                ),
              },
              {
                key: 'type',
                header: 'Referral Type',
                render: (r) => (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      background: '#f0f7ff',
                      color: '#00337e',
                    }}
                  >
                    {r.referralType}
                  </span>
                ),
              },
              {
                key: 'commission',
                header: 'Commission Amount',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#059669' }}>
                      ₹{r.commissionAmount.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                      Payout: {r.payoutStatus}
                    </div>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Lead Status',
                render: (r) => (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      background:
                        r.status === ReferralStatus.APPROVED || r.status === ReferralStatus.CONVERTED
                          ? '#dcfce7'
                          : r.status === ReferralStatus.UNDER_REVIEW
                            ? '#fef3c7'
                            : '#f1f5f9',
                      color:
                        r.status === ReferralStatus.APPROVED || r.status === ReferralStatus.CONVERTED
                          ? '#166534'
                          : r.status === ReferralStatus.UNDER_REVIEW
                            ? '#92400e'
                            : '#475569',
                    }}
                  >
                    {r.status}
                  </span>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 3. COMMISSIONS & PAYOUTS TAB */}
      {(activeTab === 'commissions' || activeTab === 'payouts') && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '2rem',
          }}
        >
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#001533', margin: '0 0 1rem' }}>
            Commission Rules & Settlement Schedule
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
            Commissions are approved by platform administration upon successful agreement execution or booking
            conversion. Partners cannot edit commission amounts. Monthly settlements are disbursed directly to your
            verified corporate account.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00337e', textTransform: 'uppercase' }}>
                Customer Referral
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0.25rem 0' }}>
                ₹5,000 / Booking
              </div>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                Awarded upon successful completion of the client&apos;s initial rental period.
              </p>
            </div>
            <div style={{ padding: '1.25rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00337e', textTransform: 'uppercase' }}>
                Product Owner Fleet Lead
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#001533', margin: '0.25rem 0' }}>
                ₹8,500 / Supplier
              </div>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                Awarded once supplier completes onboarding and lists at least 3 active equipment assets.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Submit Referral Lead */}
      {isSubmitLeadOpen && (
        <DashboardModal
          isOpen={isSubmitLeadOpen}
          onClose={() => setIsSubmitLeadOpen(false)}
          title="Submit Referral Opportunity"
          subtitle="Provide contact and lead details for commercial follow-up."
        >
          <form onSubmit={handleSubmitLead}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Lead / Contact Name *
              </label>
              <input
                type="text"
                required
                value={newLead.name}
                onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                placeholder="e.g. Vikram Singhania"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Company / Organization
              </label>
              <input
                type="text"
                value={newLead.company}
                onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
                placeholder="e.g. Singhania Infra Projects"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Contact Email *
                </label>
                <input
                  type="email"
                  required
                  value={newLead.contactEmail}
                  onChange={(e) => setNewLead({ ...newLead, contactEmail: e.target.value })}
                  placeholder="contact@company.com"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Contact Mobile *
                </label>
                <input
                  type="tel"
                  required
                  inputMode="tel"
                  maxLength={17}
                  value={newLead.contactPhone}
                  onChange={(e) => setNewLead({ ...newLead, contactPhone: e.target.value })}
                  placeholder="98765 43210"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Referral Type
                </label>
                <select
                  value={newLead.referralType}
                  onChange={(e) => setNewLead({ ...newLead, referralType: e.target.value as any })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                  <option value={ReferralType.BUSINESS_LEAD}>Business Enterprise Client</option>
                  <option value={ReferralType.PRODUCT_OWNER}>Equipment Fleet Supplier</option>
                  <option value={ReferralType.CUSTOMER}>Individual Renter Client</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  City / Location
                </label>
                <input
                  type="text"
                  value={newLead.location}
                  onChange={(e) => setNewLead({ ...newLead, location: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Requirements & Context:
              </label>
              <textarea
                rows={3}
                value={newLead.description}
                onChange={(e) => setNewLead({ ...newLead, description: e.target.value })}
                placeholder="Mention specific rental requirements, fleet sizes, or deployment timelines..."
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setIsSubmitLeadOpen(false)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Submit Referral
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
}
