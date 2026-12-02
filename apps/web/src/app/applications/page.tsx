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
  JobSeekerDashboardOverview,
  JobApplicationItem,
  JobApplicationStatus,
  JobSeekerResumeProfile,
} from '@rental-platform/types';

export default function JobSeekerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading, hasRole, isRoleApproved, getRoleLandingUrl } = useAuth();
  const canAccess = hasRole(RoleType.JOB_SEEKER) || isRoleApproved(RoleType.SUPER_ADMIN);

  const [activeTab, setActiveTab] = useState('overview');
  const [dataLoading, setDataLoading] = useState(true);

  // Data
  const [overview, setOverview] = useState<JobSeekerDashboardOverview | null>(null);
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [resumeProfile, setResumeProfile] = useState<JobSeekerResumeProfile>({ skills: [] });

  // Resume Edit Modal
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [headline, setHeadline] = useState('');
  const [yearsExp, setYearsExp] = useState(0);
  const [skillsInput, setSkillsInput] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const jobSeekerRole = user?.roles?.find((r) => r.name === RoleType.JOB_SEEKER);
  const isApproved = jobSeekerRole?.approvalStatus === ApprovalStatus.APPROVED;
  // Until an administrator approves the account, the portal is replaced by a waiting screen
  const hasPortalAccess = isApproved || isRoleApproved(RoleType.SUPER_ADMIN);

  const loadJobSeekerData = useCallback(async () => {
    setDataLoading(true);
    try {
      const [ovData, appsData] = await Promise.all([
        dashboardService.getJobSeekerDashboard(),
        dashboardService.getJobApplications(),
      ]);
      setOverview(ovData);
      setApplications(appsData);
      if (ovData.resumeProfile) {
        setResumeProfile(ovData.resumeProfile);
        setHeadline(ovData.resumeProfile.headline || '');
        setYearsExp(ovData.resumeProfile.yearsOfExperience ?? 0);
        setSkillsInput(ovData.resumeProfile.skills.join(', '));
        setPortfolioUrl(ovData.resumeProfile.portfolioUrl || '');
        setResumeUrl(ovData.resumeProfile.resumeFileUrl || '');
      }
    } catch (err) {
      console.error('Failed to load job seeker data:', err);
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
        if (hasPortalAccess) loadJobSeekerData();
      }
    }
  }, [loading, isAuthenticated, canAccess, user, router, getRoleLandingUrl, loadJobSeekerData, hasPortalAccess]);

  if (!loading && isAuthenticated && canAccess && !hasPortalAccess) {
    return <PendingApprovalNotice accountLabel="Job Seeker" status={jobSeekerRole?.approvalStatus} />;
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
          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Loading Career Center...</p>
        </div>
      </div>
    );
  }

  // Handlers
  const handleUpdateResume = async (e: React.FormEvent) => {
    e.preventDefault();
    const badLink = [resumeUrl, portfolioUrl].find((url) => url.trim() && !/^https:\/\//i.test(url.trim()));
    if (badLink) {
      alert('Links must start with https://');
      return;
    }
    try {
      const skills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const updated = await dashboardService.updateResumeProfile({
        headline,
        yearsOfExperience: yearsExp,
        skills,
        portfolioUrl: portfolioUrl.trim(),
        resumeFileUrl: resumeUrl.trim(),
        resumeFilename: resumeUrl.trim() ? 'Resume link' : '',
      });
      setResumeProfile(updated);
      setIsResumeModalOpen(false);
      setSuccessBanner('Professional credentials & resume metadata updated successfully.');
      setTimeout(() => setSuccessBanner(null), 5000);
    } catch (err: any) {
      alert(err?.message || 'Failed to update resume profile');
    }
  };

  const jobSeekerNavGroups: DashboardNavGroup[] = [
    {
      title: 'CAREER OPPORTUNITIES',
      items: [
        { id: 'overview', label: 'Overview', icon: '📊' },
        { id: 'browse-jobs', label: 'Browse Open Jobs', icon: '💼', href: '/careers' },
        { id: 'applications', label: 'My Applications', icon: '📑', badge: applications.length },
        { id: 'resume', label: 'My Resume & Skills', icon: '📄' },
        { id: 'saved-jobs', label: 'Saved Jobs', icon: '❤️', isComingSoon: true },
      ],
    },
    {
      title: 'ACCOUNT',
      items: [
        { id: 'profile', label: 'Candidate Profile', icon: '👤', href: '/account/profile' },
        { id: 'security', label: 'Account Security', icon: '🔒', href: '/account/security' },
      ],
    },
  ];

  return (
    <DashboardLayout
      roleTitle="Job Seeker Portal"
      roleBadge="Career Candidate"
      navGroups={jobSeekerNavGroups}
      activeItemId={activeTab}
      onSelectItem={(id) => setActiveTab(id)}
      actions={
        <Link href="/careers" className="btn btn-primary btn-sm">
          Browse Marketplace Careers →
        </Link>
      }
    >
      {/* Review Banner */}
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
            <strong>Candidate Verification in Progress</strong>
            <div>
              Your profile has been created and will be matched with platform openings by HR recruitment specialists.
              You can apply directly to open positions and keep your resume updated below.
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
              title="Total Applications"
              value={overview?.totalApplications || 0}
              subtitle="Submitted applications"
              icon="💼"
              accentColor="#00337e"
            />
            <DashboardStatCard
              title="Under Review"
              value={overview?.applicationsUnderReview || 0}
              subtitle="With hiring team"
              icon="⏳"
              accentColor="#f59e0b"
            />
            <DashboardStatCard
              title="Shortlisted"
              value={overview?.shortlistedApplications || 0}
              subtitle="Passed initial screen"
              icon="⭐"
              accentColor="#0a4d97"
            />
            <DashboardStatCard
              title="Interviews Scheduled"
              value={overview?.interviewInvitations || 0}
              subtitle="Upcoming meetings"
              icon="📅"
              accentColor="#16a34a"
            />
            <DashboardStatCard
              title="Rejected / Closed"
              value={overview?.rejectedApplications || 0}
              subtitle="Archived roles"
              icon="✕"
              accentColor="#64748b"
            />
          </div>

          {/* Resume Snapshot Card */}
          <div
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              border: '1px solid #e2e8f0',
              padding: '1.5rem',
              marginBottom: '2rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#00337e', textTransform: 'uppercase' }}>
                  Candidate Credential Snapshot
                </span>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#001533', margin: '0.2rem 0' }}>
                  {resumeProfile.headline || 'Add a headline to your profile'}
                </h3>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Experience:{' '}
                  <strong>
                    {resumeProfile.yearsOfExperience !== undefined
                      ? `${resumeProfile.yearsOfExperience} Years`
                      : 'Not added'}
                  </strong>{' '}
                  • File:{' '}
                  <span style={{ fontFamily: 'monospace', color: '#00337e' }}>
                    {resumeProfile.resumeFilename || 'No resume yet'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsResumeModalOpen(true)}
                className="btn btn-primary btn-sm"
              >
                Update Resume & Skills
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.75rem' }}>
              {resumeProfile.skills.map((skill, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    padding: '0.2rem 0.6rem',
                    borderRadius: '4px',
                    background: '#f0f7ff',
                    color: '#00337e',
                    border: '1px solid #bae6fd',
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. MY APPLICATIONS TAB */}
      {(activeTab === 'applications' || activeTab === 'overview') && (
        <div>
          <DashboardDataTable<JobApplicationItem>
            title="My Job Applications"
            searchPlaceholder="Search roles..."
            searchFilterKey={(a) => `${a.jobTitle} ${a.department} ${a.applicationId}`}
            data={applications}
            columns={[
              {
                key: 'job',
                header: 'Position & Department',
                render: (a) => (
                  <div>
                    <span style={{ fontWeight: 800, color: '#00337e', fontFamily: 'monospace' }}>
                      {a.applicationId}
                    </span>
                    <div style={{ fontWeight: 700, color: '#001533' }}>{a.jobTitle}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {a.department} • {a.location}
                    </div>
                  </div>
                ),
              },
              {
                key: 'date',
                header: 'Application Timeline',
                render: (a) => (
                  <div style={{ fontSize: '0.825rem' }}>
                    <div>Applied: {new Date(a.applicationDate).toLocaleDateString()}</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Updated: {new Date(a.lastUpdated).toLocaleDateString()}
                    </div>
                  </div>
                ),
              },
              {
                key: 'interview',
                header: 'Interview Status',
                render: (a) => (
                  <div>
                    {a.interviewDate ? (
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#16a34a' }}>
                        📅 Scheduled: {new Date(a.interviewDate).toLocaleDateString()}
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Not yet scheduled</span>
                    )}
                    {a.notes && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{a.notes}</div>}
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Current Status',
                render: (a) => (
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      background:
                        a.status === JobApplicationStatus.SHORTLISTED ||
                        a.status === JobApplicationStatus.INTERVIEW_SCHEDULED
                          ? '#dcfce7'
                          : a.status === JobApplicationStatus.UNDER_REVIEW
                            ? '#fef3c7'
                            : '#f1f5f9',
                      color:
                        a.status === JobApplicationStatus.SHORTLISTED ||
                        a.status === JobApplicationStatus.INTERVIEW_SCHEDULED
                          ? '#166534'
                          : a.status === JobApplicationStatus.UNDER_REVIEW
                            ? '#92400e'
                            : '#475569',
                    }}
                  >
                    {a.status}
                  </span>
                ),
              },
            ]}
          />
        </div>
      )}

      {/* 3. RESUME MANAGEMENT TAB */}
      {activeTab === 'resume' && (
        <div
          style={{
            background: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            padding: '2rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
                Curriculum Vitae & Verified Skills
              </h3>
              <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
                Secure storage: your documents are confidential and only reviewed by platform recruiters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsResumeModalOpen(true)}
              className="btn btn-primary btn-sm"
            >
              Edit Professional Profile
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00337e', textTransform: 'uppercase' }}>
                Current File on Record
              </div>
              <div style={{ fontWeight: 700, margin: '0.25rem 0', fontFamily: 'monospace' }}>
                {resumeProfile.resumeFileUrl ? (
                  <a href={resumeProfile.resumeFileUrl} target="_blank" rel="noopener noreferrer nofollow" style={{ color: '#00337e' }}>
                    Open resume
                  </a>
                ) : (
                  'No resume yet'
                )}
              </div>
              {resumeProfile.uploadedAt && (
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Last updated: {new Date(resumeProfile.uploadedAt).toLocaleDateString('en-IN')}
                </div>
              )}
            </div>

            <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#00337e', textTransform: 'uppercase' }}>
                Portfolio / Certification URL
              </div>
              <div style={{ fontWeight: 600, margin: '0.25rem 0', fontSize: '0.85rem' }}>
                {resumeProfile.portfolioUrl ? (
                  <a href={resumeProfile.portfolioUrl} target="_blank" rel="noopener noreferrer nofollow" style={{ color: '#00337e' }}>
                    {resumeProfile.portfolioUrl}
                  </a>
                ) : (
                  <span style={{ color: '#94a3b8' }}>None provided</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Resume */}
      {isResumeModalOpen && (
        <DashboardModal
          isOpen={isResumeModalOpen}
          onClose={() => setIsResumeModalOpen(false)}
          title="Update Candidate Resume & Details"
        >
          <form onSubmit={handleUpdateResume}>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Professional Headline *
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Certified Telecom & Field Operations Specialist"
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Years of Experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={yearsExp}
                  onChange={(e) => setYearsExp(Number(e.target.value))}
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Portfolio / Cert Link
                </label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Resume Link (Google Drive, Dropbox, etc.)
              </label>
              <input
                type="url"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
              <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '0.3rem' }}>
                Make sure the link can be opened by anyone with it, so our HR team can view your resume.
              </span>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Skills & Technical Expertise (comma-separated) *
              </label>
              <textarea
                required
                rows={3}
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="Fiber Optics Splicing, OTDR Testing, EPABX Setup, Generator Maintenance..."
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setIsResumeModalOpen(false)}
                className="btn btn-secondary btn-sm"
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Candidate Profile
              </button>
            </div>
          </form>
        </DashboardModal>
      )}
    </DashboardLayout>
  );
}
