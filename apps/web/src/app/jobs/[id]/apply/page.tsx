import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumb } from '../../../../components/Breadcrumb';
import { JobApplicationForm } from '../../../../components/JobApplicationForm';
import { JOB_LISTINGS } from '../../../../lib/mock-data';

interface JobApplyPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: JobApplyPageProps): Promise<Metadata> {
  const { id } = await params;
  const job = JOB_LISTINGS.find((j) => j.id === id);
  return {
    title: job ? `Apply for ${job.title}` : 'Job Application',
  };
}

export default async function JobApplyPage({ params }: JobApplyPageProps) {
  const { id } = await params;
  const job = JOB_LISTINGS.find((j) => j.id === id);
  if (!job) {
    notFound();
  }

  return (
    <div className="page-container" style={{ maxWidth: '760px' }}>
      <Breadcrumb
        items={[
          { label: 'Careers', href: '/jobs' },
          { label: job.title, href: `/jobs/${job.id}` },
          { label: 'Submit Application' },
        ]}
      />

      <div style={{ marginBottom: '1.25rem' }}>
        <Link
          href={`/jobs/${job.id}`}
          style={{
            fontSize: '0.875rem',
            color: 'var(--accent-primary)',
            fontWeight: 600,
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          ← Back to Role Details ({job.title})
        </Link>
      </div>

      <div
        className="card"
        style={{
          padding: 'clamp(1.25rem, 4vw, 2.5rem)',
          boxShadow: 'var(--shadow-floating)',
          border: '1px solid var(--border-light)',
        }}
      >
        <div style={{ marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="job-badge-dept">{job.department}</span>
            {job.salaryRange && (
              <span
                style={{
                  fontSize: '0.8rem',
                  color: 'var(--teal-700)',
                  fontWeight: 600,
                  padding: '0.2rem 0',
                }}
              >
                💵 {job.salaryRange}
              </span>
            )}
          </div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: 'var(--text-title)',
              marginBottom: '0.35rem',
            }}
          >
            Apply for {job.title}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>
            📍 {job.location} · {job.type} · Review SLA: 48 business hours
          </p>
        </div>

        <JobApplicationForm jobId={job.id} jobTitle={job.title} />
      </div>
    </div>
  );
}
