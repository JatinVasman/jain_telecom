'use client';

import React from 'react';
import Link from 'next/link';
import { ApprovalStatus } from '@rental-platform/types';
import { useAuth } from '../context/auth-context';
import { UserAvatar } from './UserAvatar';

interface PendingApprovalNoticeProps {
  /** e.g. "Product Owner" */
  accountLabel: string;
  status?: ApprovalStatus;
}

/**
 * Shown in place of a portal until an administrator approves the account. Only customers are
 * approved automatically (by verifying their email); every other account type waits here.
 */
export const PendingApprovalNotice: React.FC<PendingApprovalNoticeProps> = ({ accountLabel, status }) => {
  const { user, logout, refreshUser } = useAuth();
  const rejected = status === ApprovalStatus.REJECTED || status === ApprovalStatus.SUSPENDED;

  return (
    <div className="page-container" style={{ maxWidth: '640px', padding: '4rem 1.25rem 6rem' }}>
      <div className="card approval-notice" role="status">
        <UserAvatar name={user?.name} version={user?.avatarVersion} size={64} />
        <h1>{rejected ? 'Your account was not approved' : 'Your account is awaiting approval'}</h1>
        {rejected ? (
          <p>
            Our team was unable to approve your {accountLabel} account. If you think this is a mistake, please{' '}
            <Link href="/contact">contact us</Link>.
          </p>
        ) : (
          <>
            <p>
              Thanks for verifying your email, {user?.name?.split(' ')[0] || 'there'}. Every {accountLabel} account is
              reviewed by an administrator before the portal opens.
            </p>
            <p>We will email you at <strong>{user?.email}</strong> as soon as it is approved.</p>
          </>
        )}
        <div className="approval-notice-actions">
          {!rejected && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => refreshUser()}>
              Check again
            </button>
          )}
          <Link href="/account/profile" className="btn btn-outline btn-sm">
            My profile
          </Link>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => logout()}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
