'use client';

import React, { useState } from 'react';
import { EnquiryItem, EnquirySource, EnquiryStatus } from '@rental-platform/types';

const STATUSES: EnquiryStatus[] = ['NEW', 'REVIEWED', 'QUOTED', 'CLOSED'];
const SOURCE_LABELS: Record<EnquirySource, string> = {
  CONTACT: 'Contact form',
  CATEGORY: 'Product enquiry',
  CAREERS: 'Job application',
};

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value);

interface EnquiriesPanelProps {
  enquiries: EnquiryItem[];
  onStatusChange: (id: string, status: EnquiryStatus) => Promise<void>;
}

export const EnquiriesPanel: React.FC<EnquiriesPanelProps> = ({ enquiries, onStatusChange }) => {
  const [filter, setFilter] = useState<EnquiryStatus | 'ALL'>('ALL');
  const [savingId, setSavingId] = useState<string | null>(null);
  const visible = enquiries.filter((e) => filter === 'ALL' || e.status === filter);

  const handleChange = async (id: string, status: EnquiryStatus) => {
    setSavingId(id);
    try {
      await onStatusChange(id, status);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section aria-label="Customer enquiries">
      <div className="enquiry-toolbar">
        <div className="enquiry-filters" role="group" aria-label="Filter by status">
          {(['ALL', ...STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={`company-cat-pill ${filter === status ? 'active' : ''}`}
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
            >
              {status === 'ALL' ? 'All' : status.charAt(0) + status.slice(1).toLowerCase()} (
              {status === 'ALL'
                ? enquiries.length
                : enquiries.filter((e) => e.status === status).length}
              )
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="enquiry-empty">No enquiries here yet.</p>
      ) : (
        <ul className="enquiry-list">
          {visible.map((e) => (
            <li key={e.id} className="enquiry-card">
              <div className="enquiry-card-head">
                <div>
                  <h3>{e.subject}</h3>
                  <p>
                    {SOURCE_LABELS[e.source]} · {e.referenceCode} ·{' '}
                    {new Date(e.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>
                <label>
                  <span className="visually-hidden">Status of {e.referenceCode}</span>
                  <select
                    className="form-input"
                    value={e.status}
                    disabled={savingId === e.id}
                    onChange={(ev) => handleChange(e.id, ev.target.value as EnquiryStatus)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p className="enquiry-message">{e.message}</p>
              <dl className="enquiry-details">
                <div>
                  <dt>From</dt>
                  <dd>
                    {e.name}
                    {e.company ? `, ${e.company}` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${e.email}`}>{e.email}</a>
                  </dd>
                </div>
                {e.phone && (
                  <div>
                    <dt>Phone</dt>
                    <dd>
                      <a href={`tel:${e.phone.replace(/[^+\d]/g, '')}`}>{e.phone}</a>
                    </dd>
                  </div>
                )}
                {Object.entries(e.details ?? {}).map(([key, val]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>
                      {isHttpUrl(val) ? (
                        <a href={val} target="_blank" rel="noopener noreferrer nofollow">
                          {val}
                        </a>
                      ) : (
                        val
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
