'use client';

import React, { useState } from 'react';
import { AdminListingItem, ProductListingStatus } from '@rental-platform/types';
import { DashboardModal } from '../DashboardModal';
import {
  FilterPills,
  PanelHeader,
  PhoneLink,
  StatusBadge,
  formatDateTime,
  formatRupees,
  humanize,
} from './portal-ui';

const STATUSES = [
  ProductListingStatus.PENDING_APPROVAL,
  ProductListingStatus.ACTIVE,
  ProductListingStatus.INACTIVE,
  ProductListingStatus.REJECTED,
] as const;

const TONE = {
  PENDING_APPROVAL: 'warning',
  ACTIVE: 'success',
  INACTIVE: 'neutral',
  REJECTED: 'danger',
} as const;

interface ListingsPanelProps {
  listings: AdminListingItem[];
  canReview: boolean;
  onReview: (id: string, approved: boolean, reason?: string) => Promise<void>;
}

export const ListingsPanel: React.FC<ListingsPanelProps> = ({ listings, canReview, onReview }) => {
  const [filter, setFilter] = useState<(typeof STATUSES)[number] | 'ALL'>(
    ProductListingStatus.PENDING_APPROVAL,
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<AdminListingItem | null>(null);
  const [reason, setReason] = useState('');

  const visible = listings.filter((l) => filter === 'ALL' || l.status === filter);

  const review = async (id: string, approved: boolean, why?: string) => {
    setBusyId(id);
    try {
      await onReview(id, approved, why);
      setRejecting(null);
      setReason('');
    } catch {
      // The error was already shown; keep the dialog open so the reason is not lost
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section aria-label="Product listings">
      <PanelHeader
        title="Product Listings"
        description="Equipment submitted by product owners for review. Owners can only offer a listing once you approve it."
      />
      <FilterPills
        label="Filter listings by status"
        options={STATUSES}
        value={filter}
        onChange={setFilter}
        counts={(s) => (s === 'ALL' ? listings.length : listings.filter((l) => l.status === s).length)}
      />

      {visible.length === 0 ? (
        <p className="enquiry-empty">No listings here.</p>
      ) : (
        <ul className="enquiry-list">
          {visible.map((l) => (
            <li key={l.id} className="enquiry-card">
              <div className="enquiry-card-head">
                <div>
                  <h3>{l.name}</h3>
                  <p>
                    {l.category} · {l.location} · submitted {formatDateTime(l.createdAt)}
                  </p>
                </div>
                <StatusBadge label={humanize(l.status)} tone={TONE[l.status as keyof typeof TONE] ?? 'neutral'} />
              </div>

              <dl className="enquiry-details">
                <div>
                  <dt>Daily rate</dt>
                  <dd>{formatRupees(l.dailyRate)}</dd>
                </div>
                <div>
                  <dt>Deposit</dt>
                  <dd>{formatRupees(l.securityDeposit)}</dd>
                </div>
                <div>
                  <dt>Rental period</dt>
                  <dd>
                    {l.minDurationDays}–{l.maxDurationDays} days
                  </dd>
                </div>
                <div>
                  <dt>Units</dt>
                  <dd>{l.totalQuantity}</dd>
                </div>
                <div>
                  <dt>Owner</dt>
                  <dd>
                    {l.ownerName} · <a href={`mailto:${l.ownerEmail}`}>{l.ownerEmail}</a> ·{' '}
                    <PhoneLink phone={l.ownerPhone} />
                  </dd>
                </div>
                {l.images.length > 0 && (
                  <div>
                    <dt>Photos</dt>
                    <dd>
                      {l.images.map((src, i) => (
                        <a key={src} href={src} target="_blank" rel="noopener noreferrer nofollow">
                          Photo {i + 1}
                          {i < l.images.length - 1 ? ', ' : ''}
                        </a>
                      ))}
                    </dd>
                  </div>
                )}
                {l.reviewedBy && l.reviewedAt && (
                  <div>
                    <dt>Reviewed</dt>
                    <dd>
                      {l.reviewedBy}, {formatDateTime(l.reviewedAt)}
                    </dd>
                  </div>
                )}
                {l.rejectionReason && (
                  <div>
                    <dt>Rejection reason</dt>
                    <dd>{l.rejectionReason}</dd>
                  </div>
                )}
              </dl>

              {canReview && (
                <div className="portal-actions">
                  {l.status !== ProductListingStatus.ACTIVE && l.status !== ProductListingStatus.INACTIVE && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={busyId === l.id}
                      onClick={() => review(l.id, true)}
                    >
                      Approve
                    </button>
                  )}
                  {l.status !== ProductListingStatus.REJECTED && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      disabled={busyId === l.id}
                      onClick={() => {
                        setRejecting(l);
                        setReason('');
                      }}
                    >
                      {l.status === ProductListingStatus.PENDING_APPROVAL ? 'Reject' : 'Take down'}
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <DashboardModal
        isOpen={!!rejecting}
        onClose={() => setRejecting(null)}
        title={rejecting?.status === ProductListingStatus.PENDING_APPROVAL ? 'Reject listing' : 'Take down listing'}
        subtitle={rejecting ? `${rejecting.name} — ${rejecting.ownerName}` : undefined}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rejecting && reason.trim()) review(rejecting.id, false, reason.trim());
          }}
        >
          <label className="portal-field">
            <span>Reason (shown to the owner) *</span>
            <textarea
              className="form-input"
              required
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Please add clear photos and the equipment's model number."
            />
          </label>
          <div className="portal-actions">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRejecting(null)}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!reason.trim() || busyId === rejecting?.id}
            >
              Confirm
            </button>
          </div>
        </form>
      </DashboardModal>
    </section>
  );
};
