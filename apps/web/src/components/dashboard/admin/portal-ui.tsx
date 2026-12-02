'use client';

import React from 'react';
import { formatIndianMobile } from '@rental-platform/types';

/** Shared pieces for the admin panels that manage portal data */

export const formatRupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { dateStyle: 'medium' });

/** "PENDING_APPROVAL" -> "Pending approval" */
export const humanize = (value: string) =>
  value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, ' ');

type Tone = 'neutral' | 'info' | 'warning' | 'success' | 'danger';

const TONES: Record<Tone, { background: string; color: string }> = {
  neutral: { background: '#f1f5f9', color: '#334155' },
  info: { background: '#e0f2fe', color: '#075985' },
  warning: { background: '#fef3c7', color: '#92400e' },
  success: { background: '#dcfce7', color: '#166534' },
  danger: { background: '#fee2e2', color: '#991b1b' },
};

export const StatusBadge: React.FC<{ label: string; tone: Tone }> = ({ label, tone }) => (
  <span className="portal-badge" style={TONES[tone]}>
    {label}
  </span>
);

interface FilterPillsProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T | 'ALL';
  counts: (option: T | 'ALL') => number;
  onChange: (value: T | 'ALL') => void;
}

export function FilterPills<T extends string>({ label, options, value, counts, onChange }: FilterPillsProps<T>) {
  return (
    <div className="enquiry-toolbar">
      <div className="enquiry-filters" role="group" aria-label={label}>
        {(['ALL', ...options] as const).map((option) => (
          <button
            key={option}
            type="button"
            className={`company-cat-pill ${value === option ? 'active' : ''}`}
            aria-pressed={value === option}
            onClick={() => onChange(option as T | 'ALL')}
          >
            {option === 'ALL' ? 'All' : humanize(option)} ({counts(option as T | 'ALL')})
          </button>
        ))}
      </div>
    </div>
  );
}

export const PanelHeader: React.FC<{ title: string; description: string; action?: React.ReactNode }> = ({
  title,
  description,
  action,
}) => (
  <div className="portal-panel-head">
    <div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
    {action}
  </div>
);

export const PhoneLink: React.FC<{ phone?: string | null }> = ({ phone }) => {
  if (!phone) return <span>—</span>;
  return <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{formatIndianMobile(phone)}</a>;
};
