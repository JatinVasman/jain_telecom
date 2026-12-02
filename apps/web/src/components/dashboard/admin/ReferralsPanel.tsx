'use client';

import React, { useState } from 'react';
import { AdminReferralItem, ReferralStatus } from '@rental-platform/types';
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
  ReferralStatus.SUBMITTED,
  ReferralStatus.UNDER_REVIEW,
  ReferralStatus.CONTACTED,
  ReferralStatus.APPROVED,
  ReferralStatus.CONVERTED,
  ReferralStatus.REJECTED,
] as const;
const PAYOUTS = ['UNPAID', 'PROCESSING', 'PAID'] as const;
type Payout = (typeof PAYOUTS)[number];

const TONE: Record<ReferralStatus, 'info' | 'warning' | 'success' | 'danger' | 'neutral'> = {
  SUBMITTED: 'warning',
  UNDER_REVIEW: 'info',
  CONTACTED: 'info',
  APPROVED: 'success',
  CONVERTED: 'success',
  REJECTED: 'danger',
};

export interface ReferralChanges {
  status?: ReferralStatus;
  commissionAmount?: number;
  payoutStatus?: Payout;
  adminNotes?: string;
}

interface ReferralsPanelProps {
  referrals: AdminReferralItem[];
  canEdit: boolean;
  onSave: (id: string, changes: ReferralChanges) => Promise<void>;
}

export const ReferralsPanel: React.FC<ReferralsPanelProps> = ({ referrals, canEdit, onSave }) => {
  const [filter, setFilter] = useState<ReferralStatus | 'ALL'>('ALL');
  const visible = referrals.filter((r) => filter === 'ALL' || r.status === filter);

  return (
    <section aria-label="Partner referrals">
      <PanelHeader
        title="Partner Referrals"
        description="Leads submitted by commercial partners. Set the status and commission; partners see the result in their portal."
      />
      <FilterPills
        label="Filter referrals by status"
        options={STATUSES}
        value={filter}
        onChange={setFilter}
        counts={(s) => (s === 'ALL' ? referrals.length : referrals.filter((r) => r.status === s).length)}
      />

      {visible.length === 0 ? (
        <p className="enquiry-empty">No referrals here.</p>
      ) : (
        <ul className="enquiry-list">
          {visible.map((r) => (
            <ReferralCard key={`${r.id}-${r.updatedAt}`} referral={r} canEdit={canEdit} onSave={onSave} />
          ))}
        </ul>
      )}
    </section>
  );
};

const ReferralCard: React.FC<{
  referral: AdminReferralItem;
  canEdit: boolean;
  onSave: ReferralsPanelProps['onSave'];
}> = ({ referral: r, canEdit, onSave }) => {
  const [status, setStatus] = useState<ReferralStatus>(r.status);
  const [commission, setCommission] = useState(String(r.commissionAmount));
  const [payout, setPayout] = useState<Payout>(r.payoutStatus);
  const [notes, setNotes] = useState(r.adminNotes ?? '');
  const [saving, setSaving] = useState(false);

  const commissionValue = Number(commission);
  const commissionValid = commission.trim() !== '' && Number.isInteger(commissionValue) && commissionValue >= 0;
  const earns = status === ReferralStatus.APPROVED || status === ReferralStatus.CONVERTED;
  const changed =
    status !== r.status ||
    commissionValue !== r.commissionAmount ||
    payout !== r.payoutStatus ||
    notes.trim() !== (r.adminNotes ?? '');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commissionValid) return;
    setSaving(true);
    try {
      await onSave(r.id, {
        status,
        commissionAmount: commissionValue,
        payoutStatus: earns ? payout : 'UNPAID',
        adminNotes: notes.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="enquiry-card">
      <div className="enquiry-card-head">
        <div>
          <h3>
            {r.name}
            {r.company ? `, ${r.company}` : ''}
          </h3>
          <p>
            {humanize(r.referralType)} lead · {r.referenceId} · {formatDateTime(r.submittedAt)}
          </p>
        </div>
        <StatusBadge label={humanize(r.status)} tone={TONE[r.status]} />
      </div>

      <p className="enquiry-message">{r.description}</p>

      <dl className="enquiry-details">
        <div>
          <dt>Lead contact</dt>
          <dd>
            <a href={`mailto:${r.contactEmail}`}>{r.contactEmail}</a> · <PhoneLink phone={r.contactPhone} />
          </dd>
        </div>
        <div>
          <dt>Location</dt>
          <dd>{r.location}</dd>
        </div>
        <div>
          <dt>Partner</dt>
          <dd>
            {r.partnerName} · <a href={`mailto:${r.partnerEmail}`}>{r.partnerEmail}</a>
          </dd>
        </div>
        <div>
          <dt>Commission</dt>
          <dd>
            {formatRupees(r.commissionAmount)} · {humanize(r.payoutStatus)}
          </dd>
        </div>
      </dl>

      {canEdit && (
        <form className="portal-edit" onSubmit={save}>
          <label className="portal-field">
            <span>Status</span>
            <select className="form-input" value={status} onChange={(e) => setStatus(e.target.value as ReferralStatus)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {humanize(s)}
                </option>
              ))}
            </select>
          </label>
          <label className="portal-field">
            <span>Commission (₹)</span>
            <input
              className="form-input"
              type="number"
              min={0}
              step={1}
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
              aria-invalid={!commissionValid}
            />
          </label>
          <label className="portal-field">
            <span>Payout</span>
            <select
              className="form-input"
              value={earns ? payout : 'UNPAID'}
              disabled={!earns}
              onChange={(e) => setPayout(e.target.value as Payout)}
              title={earns ? undefined : 'Approve or convert the referral before recording a payout'}
            >
              {PAYOUTS.map((p) => (
                <option key={p} value={p}>
                  {humanize(p)}
                </option>
              ))}
            </select>
          </label>
          <label className="portal-field portal-field-wide">
            <span>Internal notes</span>
            <input
              className="form-input"
              maxLength={1000}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Only administrators see these"
            />
          </label>
          <button type="submit" className="btn btn-primary btn-sm" disabled={!changed || !commissionValid || saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </form>
      )}
    </li>
  );
};
