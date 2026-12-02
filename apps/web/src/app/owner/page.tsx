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
  OwnerDashboardOverview,
  OwnerProductItem,
  OwnerRentalRequest,
  OwnerEarningsSummary,
  ProductListingStatus,
} from '@rental-platform/types';

export default function ProductOwnerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, hasRole, isRoleApproved, getRoleLandingUrl } = useAuth();
  const canAccess = hasRole(RoleType.PRODUCT_OWNER) || isRoleApproved(RoleType.SUPER_ADMIN);

  const [activeTab, setActiveTab] = useState('overview');
  const [dataLoading, setDataLoading] = useState(true);

  // Data
  const [overview, setOverview] = useState<OwnerDashboardOverview | null>(null);
  const [products, setProducts] = useState<OwnerProductItem[]>([]);
  const [requests, setRequests] = useState<OwnerRentalRequest[]>([]);
  const [earnings, setEarnings] = useState<OwnerEarningsSummary | null>(null);

  // Modals & Forms
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Telecom & Networking',
    dailyRate: 1500,
    securityDeposit: 6000,
    minDurationDays: 1,
    maxDurationDays: 30,
    totalQuantity: 2,
    location: 'Pune Tech Zone',
  });
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const ownerRole = user?.roles?.find((r) => r.name === RoleType.PRODUCT_OWNER);
  const isApproved = ownerRole?.approvalStatus === ApprovalStatus.APPROVED;
  // Until an administrator approves the account, the portal is replaced by a waiting screen
  const hasPortalAccess = isApproved || isRoleApproved(RoleType.SUPER_ADMIN);

  const loadOwnerData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ovData, prodsData, reqsData, earnData] = await Promise.all([
        dashboardService.getOwnerDashboard(),
        dashboardService.getOwnerProducts(),
        dashboardService.getOwnerRentalRequests(),
        dashboardService.getOwnerEarnings(),
      ]);
      setOverview(ovData);
      setProducts(prodsData);
      setRequests(reqsData);
      setEarnings(earnData);
    } catch (err) {
      console.error('Failed to load owner data:', err);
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
        if (hasPortalAccess) loadOwnerData();
      }
    }
  }, [loading, isAuthenticated, canAccess, user, router, getRoleLandingUrl, loadOwnerData, hasPortalAccess]);

  if (!loading && isAuthenticated && canAccess && !hasPortalAccess) {
    return <PendingApprovalNotice accountLabel="Product Owner" status={ownerRole?.approvalStatus} />;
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
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading Fleet Owner Portal...</p>
        </div>
      </div>
    );
  }

  // Handlers
  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name.trim()) return;
    try {
      await dashboardService.addOwnerProduct(newProduct);
      setIsAddProductOpen(false);
      setNewProduct({
        name: '',
        category: 'Telecom & Networking',
        dailyRate: 1500,
        securityDeposit: 6000,
        minDurationDays: 1,
        maxDurationDays: 30,
        totalQuantity: 2,
        location: 'Pune Tech Zone',
      });
      setSuccessBanner(
        'Product submitted for review! Platform compliance specialists will review and activate your listing within 24 hours.',
      );
      await loadOwnerData();
      setTimeout(() => setSuccessBanner(null), 6000);
    } catch (err: any) {
      alert(err?.message || 'Failed to submit product');
    }
  };

  const handleToggleProductStatus = async (productId: string, currentStatus: ProductListingStatus) => {
    const nextStatus =
      currentStatus === ProductListingStatus.ACTIVE
        ? ProductListingStatus.INACTIVE
        : ProductListingStatus.ACTIVE;
    try {
      await dashboardService.updateProductStatus(productId, nextStatus);
      await loadOwnerData();
    } catch (err: any) {
      alert(err?.message || 'Failed to update listing status');
    }
  };

  const handleRequestResponse = async (requestId: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      await dashboardService.updateRentalRequestStatus(requestId, status);
      setSuccessBanner(`Rental request marked as ${status}.`);
      await loadOwnerData();
      setTimeout(() => setSuccessBanner(null), 5000);
    } catch (err: any) {
      alert(err?.message || 'Failed to update rental request');
    }
  };

  const ownerNavGroups: DashboardNavGroup[] = [
    {
      title: 'FLEET OPERATIONS',
      items: [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'my-products', label: 'My Products', icon: '📦', badge: products.length },
        { id: 'add-product', label: 'Add Product', icon: '➕' },
        { id: 'inventory', label: 'Inventory & Stock', icon: '📋' },
        { id: 'rental-requests', label: 'Rental Requests', icon: '📥', badge: overview?.newRentalRequests },
      ],
    },
    {
      title: 'FINANCE & PAYOUTS',
      items: [
        { id: 'earnings', label: 'Earnings & Revenue', icon: '💰' },
        { id: 'payouts', label: 'Payout History', icon: '🏦' },
        { id: 'locations', label: 'Depots & Locations', icon: '📍', isComingSoon: true },
        { id: 'reviews', label: 'Equipment Reviews', icon: '⭐', isComingSoon: true },
      ],
    },
    {
      title: 'ACCOUNT',
      items: [
        { id: 'profile', label: 'Business Profile', icon: '🏢', href: '/account/profile' },
        { id: 'security', label: 'Account Security', icon: '🔒', href: '/account/security' },
      ],
    },
  ];

  return (
    <DashboardLayout
      roleTitle="Product Owner Portal"
      roleBadge="Equipment Supplier"
      navGroups={ownerNavGroups}
      activeItemId={activeTab}
      onSelectItem={(id) => {
        if (id === 'add-product') {
          setIsAddProductOpen(true);
        } else {
          setActiveTab(id);
        }
      }}
      actions={
        <button
          type="button"
          onClick={() => setIsAddProductOpen(true)}
          className="btn btn-primary btn-sm"
        >
          + Add New Equipment
        </button>
      }
    >
      {/* Role Approval Status Banner if Pending Review */}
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
            <strong>Supplier Account Status: Pending Platform Verification</strong>
            <div>
              You can stage and prepare your equipment listings below. New submissions undergo standard compliance
              review before becoming bookable by public renters.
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
              title="Listed Products"
              value={overview?.totalListedProducts || 0}
              subtitle="Total catalog items"
              icon="📦"
              accentColor="#00337e"
            />
            <DashboardStatCard
              title="Active Listings"
              value={overview?.activeListings || 0}
              subtitle="Live on marketplace"
              icon="✓"
              accentColor="#16a34a"
            />
            <DashboardStatCard
              title="Pending Approval"
              value={overview?.pendingApproval || 0}
              subtitle="Under review"
              icon="⏳"
              accentColor="#f59e0b"
            />
            <DashboardStatCard
              title="Currently Rented"
              value={overview?.activeRentals || 0}
              subtitle="Units with customers"
              icon="⚡"
              accentColor="#0a4d97"
            />
            <DashboardStatCard
              title="New Rental Requests"
              value={overview?.newRentalRequests || 0}
              subtitle="Awaiting response"
              icon="📥"
              accentColor="#dc2626"
            />
            <DashboardStatCard
              title="Total Revenue"
              value={`₹${(overview?.totalRentalRevenue || 0).toLocaleString()}`}
              subtitle="Gross rental income"
              icon="💰"
              accentColor="#059669"
            />
            <DashboardStatCard
              title="Pending Payout"
              value={`₹${(overview?.pendingPayouts || 0).toLocaleString()}`}
              subtitle="Next settlement cycle"
              icon="🏦"
              accentColor="#d97706"
            />
          </div>

          {/* Inventory Breakdown Card */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1.5rem',
              marginBottom: '2rem',
            }}
          >
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#001533', margin: '0 0 1rem' }}>
              Fleet Inventory & Quantities
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: '1rem',
              }}
            >
              <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Total Fleet Units</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#001533' }}>
                  {overview?.inventorySummary.totalQuantity || 0}
                </div>
              </div>
              <div style={{ padding: '1rem', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                <span style={{ fontSize: '0.78rem', color: '#166534' }}>Available for Booking</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#166534' }}>
                  {overview?.inventorySummary.availableQuantity || 0}
                </div>
              </div>
              <div style={{ padding: '1rem', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                <span style={{ fontSize: '0.78rem', color: '#00337e' }}>Currently Deployed</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#00337e' }}>
                  {overview?.inventorySummary.rentedQuantity || 0}
                </div>
              </div>
              <div style={{ padding: '1rem', background: '#fffbeb', borderRadius: '8px', border: '1px solid #fde68a' }}>
                <span style={{ fontSize: '0.78rem', color: '#92400e' }}>Reserved / Pending</span>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#92400e' }}>
                  {overview?.inventorySummary.reservedQuantity || 0}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MY PRODUCTS TAB */}
      {(activeTab === 'my-products' || activeTab === 'inventory') && (
        <div>
          <DashboardDataTable<OwnerProductItem>
            title="My Registered Equipment"
            searchPlaceholder="Filter my equipment..."
            searchFilterKey={(p) => `${p.name} ${p.category} ${p.location}`}
            data={products}
            actionButton={
              <button
                type="button"
                onClick={() => setIsAddProductOpen(true)}
                className="btn btn-primary btn-sm"
              >
                + Add Equipment
              </button>
            }
            columns={[
              {
                key: 'name',
                header: 'Equipment',
                render: (p) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <img
                      src={p.images[0] || '/products/epabx-system.jpg'}
                      alt=""
                      style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, color: '#001533' }}>{p.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {p.category} • {p.location}
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: 'rates',
                header: 'Pricing & Deposit',
                render: (p) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#00337e' }}>₹{p.dailyRate.toLocaleString()}/day</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Deposit: ₹{p.securityDeposit.toLocaleString()}
                    </div>
                  </div>
                ),
              },
              {
                key: 'inventory',
                header: 'Stock Levels',
                render: (p) => (
                  <div style={{ fontSize: '0.825rem' }}>
                    <div>
                      Total: <strong>{p.totalQuantity}</strong>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#16a34a' }}>
                      Avail: {p.availableQuantity} • Rented: {p.rentedQuantity}
                    </div>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Listing Status',
                render: (p) => (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      background:
                        p.status === ProductListingStatus.ACTIVE
                          ? '#dcfce7'
                          : p.status === ProductListingStatus.PENDING_APPROVAL
                            ? '#fef3c7'
                            : '#f1f5f9',
                      color:
                        p.status === ProductListingStatus.ACTIVE
                          ? '#166534'
                          : p.status === ProductListingStatus.PENDING_APPROVAL
                            ? '#92400e'
                            : '#475569',
                    }}
                  >
                    {p.status}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (p) => (
                  <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                    {p.status === ProductListingStatus.ACTIVE && (
                      <button
                        type="button"
                        onClick={() => handleToggleProductStatus(p.id, p.status)}
                        className="btn btn-outline btn-sm"
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                      >
                        Pause Listing
                      </button>
                    )}
                    {p.status === ProductListingStatus.INACTIVE && (
                      <button
                        type="button"
                        onClick={() => handleToggleProductStatus(p.id, p.status)}
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}
                      >
                        Activate
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 3. RENTAL REQUESTS TAB */}
      {activeTab === 'rental-requests' && (
        <div>
          <DashboardDataTable<OwnerRentalRequest>
            title="Customer Rental Requests"
            searchPlaceholder="Search requests..."
            searchFilterKey={(r) => `${r.customerName} ${r.productName} ${r.requestId}`}
            data={requests}
            columns={[
              {
                key: 'reqId',
                header: 'Request Ref',
                render: (r) => (
                  <div>
                    <span style={{ fontWeight: 800, color: '#00337e', fontFamily: 'monospace' }}>
                      {r.requestId}
                    </span>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {new Date(r.requestDate).toLocaleDateString()}
                    </div>
                  </div>
                ),
              },
              {
                key: 'customer',
                header: 'Customer Details',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#001533' }}>{r.customerName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.customerEmail}</div>
                  </div>
                ),
              },
              {
                key: 'product',
                header: 'Requested Product & Duration',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 600 }}>{r.productName}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Duration: <strong>{r.requestedDuration}</strong>
                    </div>
                  </div>
                ),
              },
              {
                key: 'financials',
                header: 'Booking Value',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#00337e' }}>₹{r.rentalAmount.toLocaleString()}</div>
                    <div style={{ fontSize: '0.72rem', color: '#16a34a' }}>
                      Deposit: ₹{r.securityDeposit.toLocaleString()}
                    </div>
                  </div>
                ),
              },
              {
                key: 'actions',
                header: 'Decision Actions',
                align: 'right',
                render: (r) => (
                  <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                    {r.status === 'NEW' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRequestResponse(r.id, 'ACCEPTED')}
                          className="btn btn-primary btn-sm"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.65rem' }}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestResponse(r.id, 'REJECTED')}
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.3rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid #fecaca',
                            background: '#fff1f2',
                            color: '#e11d48',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Decline
                        </button>
                      </>
                    ) : (
                      <span
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '0.2rem 0.55rem',
                          borderRadius: '9999px',
                          background: r.status === 'ACCEPTED' ? '#dcfce7' : '#fee2e2',
                          color: r.status === 'ACCEPTED' ? '#166534' : '#991b1b',
                        }}
                      >
                        {r.status}
                      </span>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 4. EARNINGS & PAYOUTS TAB */}
      {(activeTab === 'earnings' || activeTab === 'payouts') && (
        <div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem',
            }}
          >
            <DashboardStatCard
              title="Gross Rental Revenue"
              value={`₹${(earnings?.grossRentalRevenue || 0).toLocaleString()}`}
              subtitle="All completed bookings"
              icon="📈"
              accentColor="#00337e"
            />
            <DashboardStatCard
              title="Platform Commission"
              value={`₹${(earnings?.platformCommission || 0).toLocaleString()}`}
              subtitle="15% standard rate"
              icon="🏷️"
              accentColor="#64748b"
            />
            <DashboardStatCard
              title="Net Owner Earnings"
              value={`₹${(earnings?.netEarnings || 0).toLocaleString()}`}
              subtitle="After commission deduction"
              icon="💰"
              accentColor="#16a34a"
            />
            <DashboardStatCard
              title="Pending Payout"
              value={`₹${(earnings?.pendingPayouts || 0).toLocaleString()}`}
              subtitle="Transfer in progress"
              icon="🏦"
              accentColor="#f59e0b"
            />
          </div>

          <div
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1.5rem',
            }}
          >
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#001533', margin: '0 0 1rem' }}>
              Direct Bank Payout History
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {earnings?.payoutHistory.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    borderRadius: '8px',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  <div>
                    <strong style={{ color: '#00337e', fontFamily: 'monospace' }}>{p.reference}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {p.method} • {p.date}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, color: '#16a34a' }}>₹{p.amount.toLocaleString()}</div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '0.1rem 0.45rem',
                        borderRadius: '9999px',
                        background: '#dcfce7',
                        color: '#166534',
                      }}
                    >
                      {p.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Equipment */}
      {isAddProductOpen && (
        <DashboardModal
          isOpen={isAddProductOpen}
          onClose={() => setIsAddProductOpen(false)}
          title="List New Equipment for Rental"
          subtitle="All new listings require compliance review before being published."
        >
          <form onSubmit={handleAddProductSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Equipment Name *
              </label>
              <input
                type="text"
                required
                value={newProduct.name}
                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                placeholder="e.g. 10kVA Portable Inverter Generator"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Category
                </label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                >
                  <option value="Power & Energy">Power & Energy</option>
                  <option value="Telecom & Networking">Telecom & Networking</option>
                  <option value="IT & Data Centers">IT & Data Centers</option>
                  <option value="Camera Equipment">Camera Equipment</option>
                  <option value="Tools & Machinery">Tools & Machinery</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Fleet Quantity
                </label>
                <input
                  type="number"
                  step={1}
                  min={1}
                  required
                  value={newProduct.totalQuantity}
                  onChange={(e) => setNewProduct({ ...newProduct, totalQuantity: Number(e.target.value) })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Daily Rental Rate (₹) *
                </label>
                <input
                  type="number"
                  step={1}
                  min={100}
                  required
                  value={newProduct.dailyRate}
                  onChange={(e) => setNewProduct({ ...newProduct, dailyRate: Number(e.target.value) })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Security Deposit (₹) *
                </label>
                <input
                  type="number"
                  step={1}
                  min={500}
                  required
                  value={newProduct.securityDeposit}
                  onChange={(e) => setNewProduct({ ...newProduct, securityDeposit: Number(e.target.value) })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Depot Location / Warehouse
              </label>
              <input
                type="text"
                required
                value={newProduct.location}
                onChange={(e) => setNewProduct({ ...newProduct, location: e.target.value })}
                placeholder="e.g. Pune Tech Zone or Mumbai Hub"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setIsAddProductOpen(false)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Submit for Compliance Review
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
}
