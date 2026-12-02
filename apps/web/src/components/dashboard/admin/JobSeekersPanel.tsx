'use client';

import React, { useState } from 'react';
import { AdminJobSeekerItem, ApprovalStatus } from '@rental-platform/types';
import { FilterPills, PanelHeader, PhoneLink, StatusBadge, formatDate, humanize } from './portal-ui';

const STATUSES = [ApprovalStatus.PENDING_REVIEW, ApprovalStatus.APPROVED, ApprovalStatus.REJECTED] as const;

const TONE: Partial<Record<ApprovalStatus, 'warning' | 'success' | 'danger'>> = {
  PENDING_REVIEW: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
};

interface JobSeekersPanelProps {
  jobSeekers: AdminJobSeekerItem[];
  canApprove: boolean;
  onApprove: (userId: string, name: string) => Promise<void>;
}

export const JobSeekersPanel: React.FC<JobSeekersPanelProps> = ({ jobSeekers, canApprove, onApprove }) => {
  const [filter, setFilter] = useState<ApprovalStatus | 'ALL'>('ALL');
  const [busyId, setBusyId] = useState<string | null>(null);
  const visible = jobSeekers.filter((j) => filter === 'ALL' || j.approvalStatus === filter);

  const approve = async (j: AdminJobSeekerItem) => {
    setBusyId(j.userId);
    try {
      await onApprove(j.userId, j.name);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section aria-label="Job seekers">
      <PanelHeader
        title="Job Seekers"
        description="Candidates who registered for careers, with the profile and resume they have saved."
      />
      <FilterPills
        label="Filter job seekers by approval"
        options={STATUSES}
        value={filter}
        onChange={setFilter}
        counts={(s) =>
          s === 'ALL' ? jobSeekers.length : jobSeekers.filter((j) => j.approvalStatus === s).length
        }
      />

      {visible.length === 0 ? (
        <p className="enquiry-empty">No job seekers here.</p>
      ) : (
        <ul className="enquiry-list">
          {visible.map((j) => (
            <li key={j.userId} className="enquiry-card">
              <div className="enquiry-card-head">
                <div>
                  <h3>{j.name}</h3>
                  <p>
                    {j.profile?.headline || 'No headline yet'} · registered {formatDate(j.registeredAt)}
                  </p>
                </div>
                <StatusBadge label={humanize(j.approvalStatus)} tone={TONE[j.approvalStatus] ?? 'warning'} />
              </div>

              <dl className="enquiry-details">
                <div>
                  <dt>Contact</dt>
                  <dd>
                    <a href={`mailto:${j.email}`}>{j.email}</a> · <PhoneLink phone={j.phone} />
                  </dd>
                </div>
                <div>
                  <dt>Experience</dt>
                  <dd>
                    {j.profile?.yearsOfExperience !== undefined ? `${j.profile.yearsOfExperience} years` : '—'}
                  </dd>
                </div>
                <div>
                  <dt>Resume</dt>
                  <dd>
                    {j.profile?.resumeFileUrl ? (
                      <a href={j.profile.resumeFileUrl} target="_blank" rel="noopener noreferrer nofollow">
                        Open resume
                      </a>
                    ) : (
                      'Not added'
                    )}
                  </dd>
                </div>
                {j.profile?.portfolioUrl && (
                  <div>
                    <dt>Portfolio</dt>
                    <dd>
                      <a href={j.profile.portfolioUrl} target="_blank" rel="noopener noreferrer nofollow">
                        {j.profile.portfolioUrl}
                      </a>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>Skills</dt>
                  <dd>{j.profile?.skills.length ? j.profile.skills.join(', ') : '—'}</dd>
                </div>
              </dl>

              {canApprove && j.approvalStatus === ApprovalStatus.PENDING_REVIEW && (
                <div className="portal-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={busyId === j.userId}
                    onClick={() => approve(j)}
                  >
                    Approve candidate
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
