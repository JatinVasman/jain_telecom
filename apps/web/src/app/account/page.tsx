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
import { DashboardDataTable } from '../../components/dashboard/DashboardDataTable';
import { DashboardModal } from '../../components/dashboard/DashboardModal';
import {
  CustomerDashboardOverview,
  CustomerRentalItem,
  CustomerAddress,
  RentalStatus,
  PaymentStatus,
} from '@rental-platform/types';

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [dataLoading, setDataLoading] = useState(true);

  // Data
  const [overview, setOverview] = useState<CustomerDashboardOverview | null>(null);
  const [rentals, setRentals] = useState<CustomerRentalItem[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);

  // Modals
  const [selectedRentalForExtension, setSelectedRentalForExtension] = useState<CustomerRentalItem | null>(null);
  const [extensionDays, setExtensionDays] = useState(7);
  const [selectedRentalForIssue, setSelectedRentalForIssue] = useState<CustomerRentalItem | null>(null);
  const [issueDescription, setIssueDescription] = useState('');
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: '',
    street: '',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '',
    type: 'HOME' as 'HOME' | 'OFFICE' | 'OTHER',
  });
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  const loadCustomerData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ovData, rentalsData, addrData] = await Promise.all([
        dashboardService.getCustomerDashboard(),
        dashboardService.getCustomerRentals(),
        dashboardService.getCustomerAddresses(),
      ]);
      setOverview(ovData);
      setRentals(rentalsData);
      setAddresses(addrData);
    } catch (err) {
      console.error('Failed to load customer dashboard data:', err);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.push('/login');
      } else {
        loadCustomerData();
      }
    }
  }, [loading, isAuthenticated, router, loadCustomerData]);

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
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading Customer Account Center...</p>
        </div>
      </div>
    );
  }

  // Handlers
  const handleExtensionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRentalForExtension) return;
    try {
      const res = await dashboardService.requestRentalExtension(selectedRentalForExtension.id, extensionDays);
      setSelectedRentalForExtension(null);
      setActionSuccessMessage(res.message);
      await loadCustomerData();
      setTimeout(() => setActionSuccessMessage(null), 5000);
    } catch (err: any) {
      alert(err?.message || 'Failed to request extension');
    }
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRentalForIssue || !issueDescription.trim()) return;
    try {
      const res = await dashboardService.reportRentalIssue(selectedRentalForIssue.id, issueDescription);
      setSelectedRentalForIssue(null);
      setIssueDescription('');
      setActionSuccessMessage(res.message);
      await loadCustomerData();
      setTimeout(() => setActionSuccessMessage(null), 5000);
    } catch (err: any) {
      alert(err?.message || 'Failed to submit issue');
    }
  };

  const handleAddAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddress.label || !newAddress.street || !newAddress.postalCode) {
      alert('Please complete all required address fields.');
      return;
    }
    try {
      await dashboardService.addCustomerAddress(newAddress);
      setIsAddAddressOpen(false);
      setNewAddress({
        label: '',
        street: '',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '',
        type: 'HOME',
      });
      await loadCustomerData();
    } catch (err: any) {
      alert(err?.message || 'Failed to save address');
    }
  };

  const customerNavGroups: DashboardNavGroup[] = [
    {
      title: 'RENTAL DASHBOARD',
      items: [
        { id: 'overview', label: 'Overview', icon: '🏠' },
        { id: 'browse', label: 'Browse Catalogue', icon: '🔍', href: '/categories' },
        { id: 'my-rentals', label: 'My Rentals', icon: '📦', badge: rentals.length },
        {
          id: 'active-rentals',
          label: 'Active Rentals',
          icon: '⚡',
          badge: overview?.activeRentals,
        },
        { id: 'rental-history', label: 'Rental History', icon: '📜' },
        { id: 'saved-products', label: 'Saved Products', icon: '❤️', badge: overview?.savedProductsCount },
      ],
    },
    {
      title: 'ACCOUNT & BILLING',
      items: [
        { id: 'addresses', label: 'Addresses', icon: '📍', badge: addresses.length },
        { id: 'payments', label: 'Payments & Invoices', icon: '💳' },
        { id: 'support', label: 'Support & Tickets', icon: '🎧' },
        { id: 'profile', label: 'My Profile', icon: '👤', href: '/account/profile' },
        { id: 'security', label: 'Account Security', icon: '🔒', href: '/account/security' },
      ],
    },
  ];

  const activeRentalsList = rentals.filter((r) => r.rentalStatus === RentalStatus.ACTIVE);
  const completedRentalsList = rentals.filter((r) => r.rentalStatus !== RentalStatus.ACTIVE);

  return (
    <DashboardLayout
      roleTitle="Customer Account"
      roleBadge="Verified Renter"
      navGroups={customerNavGroups}
      activeItemId={activeTab}
      onSelectItem={(id) => setActiveTab(id)}
      actions={
        <Link href="/categories" className="btn btn-primary btn-sm">
          Browse Equipment Catalogue →
        </Link>
      }
    >
      {/* Success Notification Alert */}
      {actionSuccessMessage && (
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
          <span>{actionSuccessMessage}</span>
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
              title="Total Rentals"
              value={overview?.totalRentals || 0}
              subtitle="Lifetime bookings"
              icon="📦"
              accentColor="#00337e"
            />
            <DashboardStatCard
              title="Active Rentals"
              value={overview?.activeRentals || 0}
              subtitle="Currently deployed"
              icon="⚡"
              accentColor="#0a4d97"
            />
            <DashboardStatCard
              title="Upcoming Returns"
              value={overview?.upcomingReturns || 0}
              subtitle="Due this week"
              icon="📅"
              accentColor="#d97706"
            />
            <DashboardStatCard
              title="Completed Rentals"
              value={overview?.completedRentals || 0}
              subtitle="Returned successfully"
              icon="✓"
              accentColor="#059669"
            />
          </div>

          {/* Active Rentals Quick Section */}
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#001533', margin: 0 }}>
                Currently Active Rentals
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('active-rentals')}
                style={{ background: 'none', border: 'none', color: '#00337e', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer' }}
              >
                View all active →
              </button>
            </div>

            {activeRentalsList.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
                {activeRentalsList.map((rental) => (
                  <div
                    key={rental.id}
                    style={{
                      background: '#ffffff',
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      padding: '1.25rem',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                      <img
                        src={rental.productImage || '/hero/cctv-cameras.jpg'}
                        alt=""
                        style={{ width: '64px', height: '64px', borderRadius: '8px', objectFit: 'cover' }}
                      />
                      <div>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#00337e', textTransform: 'uppercase' }}>
                          {rental.category}
                        </span>
                        <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#001533', margin: '0.15rem 0 0.35rem' }}>
                          {rental.productName}
                        </h4>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          Ref: <strong style={{ color: '#1e293b' }}>{rental.rentalId}</strong>
                        </div>
                      </div>
                    </div>

                    <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.8rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <span style={{ color: '#64748b' }}>Return Deadline:</span>
                        <strong style={{ color: '#001533' }}>
                          {new Date(rental.returnDeadline).toLocaleDateString()}
                        </strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b' }}>Deposit Paid:</span>
                        <strong style={{ color: '#16a34a' }}>₹{rental.securityDeposit.toLocaleString()}</strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedRentalForExtension(rental)}
                        className="btn btn-outline btn-sm"
                        style={{ flex: 1, fontSize: '0.78rem' }}
                      >
                        Request Extension
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedRentalForIssue(rental)}
                        style={{
                          flex: 1,
                          fontSize: '0.78rem',
                          padding: '0.4rem',
                          borderRadius: '6px',
                          border: '1px solid #fecaca',
                          background: '#fff1f2',
                          color: '#e11d48',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Report Issue
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div
                style={{
                  padding: '2.5rem',
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px dashed #cbd5e1',
                  textAlign: 'center',
                }}
              >
                <p style={{ color: '#64748b', margin: '0 0 1rem' }}>You have no active rentals currently.</p>
                <Link href="/categories" className="btn btn-primary btn-sm">
                  Find Equipment to Rent →
                </Link>
              </div>
            )}
          </div>

          {/* Recent Activity Feed */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1.5rem',
            }}
          >
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#001533', margin: '0 0 1rem' }}>
              Recent Account Activity
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {overview?.recentActivity?.map((act) => (
                <div
                  key={act.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 1rem',
                    borderRadius: '8px',
                    background: '#f8fafc',
                    border: '1px solid #f1f5f9',
                    fontSize: '0.85rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ fontSize: '1.1rem' }}>
                      {act.type === 'RENTAL' ? '📦' : act.type === 'PAYMENT' ? '💳' : '🛡️'}
                    </span>
                    <span style={{ fontWeight: 600, color: '#1e293b' }}>{act.description}</span>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {new Date(act.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. MY RENTALS & ACTIVE RENTALS */}
      {(activeTab === 'my-rentals' || activeTab === 'active-rentals' || activeTab === 'rental-history') && (
        <div>
          <DashboardDataTable<CustomerRentalItem>
            title={
              activeTab === 'active-rentals'
                ? 'Active Rentals'
                : activeTab === 'rental-history'
                  ? 'Rental History'
                  : 'All Rentals'
            }
            searchPlaceholder="Search rentals by product or ID..."
            searchFilterKey={(r) => `${r.productName} ${r.rentalId} ${r.category}`}
            data={
              activeTab === 'active-rentals'
                ? activeRentalsList
                : activeTab === 'rental-history'
                  ? completedRentalsList
                  : rentals
            }
            columns={[
              {
                key: 'product',
                header: 'Product Details',
                render: (r) => (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <img
                      src={r.productImage || '/hero/cctv-cameras.jpg'}
                      alt=""
                      style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, color: '#001533' }}>{r.productName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        ID: <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{r.rentalId}</span>
                      </div>
                    </div>
                  </div>
                ),
              },
              {
                key: 'dates',
                header: 'Rental Period',
                render: (r) => (
                  <div>
                    <div style={{ fontSize: '0.825rem', fontWeight: 600 }}>
                      {new Date(r.startDate).toLocaleDateString()} → {new Date(r.endDate).toLocaleDateString()}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Deadline: {new Date(r.returnDeadline).toLocaleDateString()}
                    </div>
                  </div>
                ),
              },
              {
                key: 'amount',
                header: 'Financials',
                render: (r) => (
                  <div>
                    <div style={{ fontWeight: 700, color: '#00337e' }}>₹{r.totalAmount.toLocaleString()}</div>
                    <div style={{ fontSize: '0.72rem', color: '#16a34a' }}>{r.paymentStatus}</div>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (r) => (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      background: r.rentalStatus === RentalStatus.ACTIVE ? '#dcfce7' : '#eff6ff',
                      color: r.rentalStatus === RentalStatus.ACTIVE ? '#166534' : '#00337e',
                    }}
                  >
                    {r.rentalStatus}
                  </span>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                render: (r) => (
                  <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                    {r.rentalStatus === RentalStatus.ACTIVE && (
                      <>
                        <button
                          type="button"
                          onClick={() => setSelectedRentalForExtension(r)}
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                        >
                          Extend
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedRentalForIssue(r)}
                          style={{
                            fontSize: '0.75rem',
                            padding: '0.3rem 0.6rem',
                            borderRadius: '6px',
                            border: '1px solid #fecaca',
                            background: '#fff1f2',
                            color: '#e11d48',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Issue
                        </button>
                      </>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 3. SAVED PRODUCTS */}
      {activeTab === 'saved-products' && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '2.5rem',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>❤️</div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 0.5rem' }}>Saved Wishlist</h3>
          <p style={{ color: '#64748b', fontSize: '0.9rem', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            Bookmark power equipment, electronics, and cameras while browsing the catalogue to quickly reserve them later.
          </p>
          <Link href="/categories" className="btn btn-primary btn-sm">
            Browse Catalogue & Save Items →
          </Link>
        </div>
      )}

      {/* 4. ADDRESSES */}
      {activeTab === 'addresses' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#001533', margin: 0 }}>
              Saved Delivery Addresses
            </h3>
            <button
              type="button"
              onClick={() => setIsAddAddressOpen(true)}
              className="btn btn-primary btn-sm"
            >
              + Add New Address
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {addresses.map((addr) => (
              <div
                key={addr.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  padding: '1.25rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#001533' }}>{addr.label}</span>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      background: '#f0f7ff',
                      color: '#00337e',
                    }}
                  >
                    {addr.type}
                  </span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5, margin: 0 }}>
                  {addr.street}
                  <br />
                  {addr.city}, {addr.state} — {addr.postalCode}
                  <br />
                  {addr.country}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. PAYMENTS & INVOICES */}
      {activeTab === 'payments' && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '2rem',
          }}
        >
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#001533', margin: '0 0 1rem' }}>
            Payments & Downloadable Invoices
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            All marketplace transactions generate GST compliant digital receipts.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                background: '#f8fafc',
              }}
            >
              <div>
                <strong style={{ color: '#00337e' }}>INV-2026-88219</strong>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Sony FX3 Camera Kit • Paid ₹24,500</div>
              </div>
              <button
                type="button"
                onClick={() => alert('Invoice receipt PDF generated and sent to your registered email.')}
                className="btn btn-outline btn-sm"
              >
                Download PDF Receipt
              </button>
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                background: '#f8fafc',
              }}
            >
              <div>
                <strong style={{ color: '#00337e' }}>INV-2026-88204</strong>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>15kVA Diesel Generator Set • Paid ₹42,000</div>
              </div>
              <button
                type="button"
                onClick={() => alert('Invoice receipt PDF generated and sent to your registered email.')}
                className="btn btn-outline btn-sm"
              >
                Download PDF Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. SUPPORT & TICKETS */}
      {activeTab === 'support' && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '2rem',
          }}
        >
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#001533', margin: '0 0 0.5rem' }}>
            Customer Support Center
          </h3>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Need operational assistance with equipment setup or delivery? Reach our 24/7 support desk.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              alert('Support ticket submitted! Ticket reference #TK-9812. Our representative will call you within 15 minutes.');
            }}
          >
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Subject / Issue Category:
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Delivery status inquiry or equipment operation question"
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Describe Your Request:
              </label>
              <textarea
                required
                rows={4}
                placeholder="Please describe how we can assist you..."
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Submit Support Ticket
            </button>
          </form>
        </div>
      )}

      {/* Modal: Request Rental Extension */}
      {selectedRentalForExtension && (
        <DashboardModal
          isOpen={!!selectedRentalForExtension}
          onClose={() => setSelectedRentalForExtension(null)}
          title="Request Rental Extension"
          subtitle={selectedRentalForExtension.productName}
        >
          <form onSubmit={handleExtensionSubmit}>
            <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '1.25rem', lineHeight: 1.5 }}>
              Current Return Deadline:{' '}
              <strong>{new Date(selectedRentalForExtension.returnDeadline).toLocaleDateString()}</strong>.
              Daily rate for this equipment is ₹{selectedRentalForExtension.dailyRate.toLocaleString()}/day.
            </p>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Additional Rental Duration:
              </label>
              <select
                value={extensionDays}
                onChange={(e) => setExtensionDays(Number(e.target.value))}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value={3}>+ 3 Days (₹{(selectedRentalForExtension.dailyRate * 3).toLocaleString()})</option>
                <option value={7}>+ 7 Days (₹{(selectedRentalForExtension.dailyRate * 7).toLocaleString()})</option>
                <option value={14}>+ 14 Days (₹{(selectedRentalForExtension.dailyRate * 14).toLocaleString()})</option>
                <option value={30}>+ 30 Days (₹{(selectedRentalForExtension.dailyRate * 30).toLocaleString()})</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setSelectedRentalForExtension(null)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Confirm Extension Request
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* Modal: Report Rental Issue */}
      {selectedRentalForIssue && (
        <DashboardModal
          isOpen={!!selectedRentalForIssue}
          onClose={() => setSelectedRentalForIssue(null)}
          title="Report Equipment Issue"
          subtitle={selectedRentalForIssue.productName}
        >
          <form onSubmit={handleIssueSubmit}>
            <p style={{ fontSize: '0.875rem', color: '#475569', marginBottom: '1rem', lineHeight: 1.5 }}>
              Reporting an issue alerts platform operations and immediately schedules a field technician inspection.
            </p>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Describe Issue or Malfunction:
              </label>
              <textarea
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                required
                rows={3}
                placeholder="e.g. Battery not holding full charge or lens autofocus motor error..."
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setSelectedRentalForIssue(null)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-danger btn-sm"
                style={{ background: '#dc2626', color: '#ffffff', border: 'none' }}
              >
                Dispatch Technician / Report Issue
              </button>
            </div>
          </form>
        </DashboardModal>
      )}

      {/* Modal: Add Address */}
      {isAddAddressOpen && (
        <DashboardModal
          isOpen={isAddAddressOpen}
          onClose={() => setIsAddAddressOpen(false)}
          title="Add Delivery Address"
        >
          <form onSubmit={handleAddAddressSubmit}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Address Label *
              </label>
              <input
                type="text"
                required
                value={newAddress.label}
                onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                placeholder="e.g. Production Studio, Site Warehouse"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Address Type
              </label>
              <select
                value={newAddress.type}
                onChange={(e) => setNewAddress({ ...newAddress, type: e.target.value as any })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              >
                <option value="HOME">Home</option>
                <option value="OFFICE">Office</option>
                <option value="OTHER">Other / Job Site</option>
              </select>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Street Address *
              </label>
              <textarea
                required
                rows={2}
                value={newAddress.street}
                onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                placeholder="Unit, Building name, Street"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  City
                </label>
                <input
                  type="text"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Postal Code *
                </label>
                <input
                  type="text"
                  required
                  value={newAddress.postalCode}
                  onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                  placeholder="411001"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setIsAddAddressOpen(false)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Address
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
}
