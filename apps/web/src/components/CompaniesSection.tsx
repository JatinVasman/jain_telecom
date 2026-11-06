'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ALL_COMPANIES, getCategoryDisplayName, CompanyItem } from '../lib/brand-data';

// Helper to get initials
function getInitials(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9 ]/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CO';
  if (parts.length === 1) {
    const first = parts[0] || '';
    return first.slice(0, 2).toUpperCase();
  }
  const first = parts[0] || '';
  const second = parts[1] || '';
  return ((first[0] || '') + (second[0] || '')).toUpperCase() || 'CO';
}

// Curated showcase categories for the homepage preview
const SHOWCASE_TABS = [
  { id: 'all', label: 'Top Leaders' },
  { id: 'cctv-surveillance', label: 'CCTV & Optics' },
  { id: 'power-supplies', label: 'Inverters & UPS' },
  { id: 'solar-solutions', label: 'Solar & Storage' },
  { id: 'epabx-intercom-systems', label: 'EPABX & Voice' },
  { id: 'networking-equipment', label: 'Networking Gear' },
  { id: 'it-server-racks', label: 'Server Racks' },
  { id: 'storage-devices', label: 'Data Storage' },
];

// Highlighted enterprise brands for each tab
const HIGHLIGHTED_IDS = [
  'hikvision',
  'cisco',
  'apc-schneider',
  'tata-power-solar',
  'panasonic',
  'exide',
  'vertiv',
  'd-link',
  'dell',
  'rittal',
  'sungrow',
  'grandstream',
];

export const CompaniesSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('all');

  // Filtered brands for display
  const displayCompanies = React.useMemo(() => {
    if (activeTab === 'all') {
      return ALL_COMPANIES.filter((c) => HIGHLIGHTED_IDS.includes(c.id)).slice(0, 8);
    }
    return ALL_COMPANIES.filter((c) =>
      c.equipmentCategories.some(
        (cat) =>
          cat === activeTab ||
          (activeTab === 'networking-equipment' && cat === 'routers-switches') ||
          (activeTab === 'epabx-intercom-systems' && cat === 'epabx-exchange-intercom') ||
          (activeTab === 'power-supplies' && cat === 'batteries')
      )
    ).slice(0, 8);
  }, [activeTab]);

  return (
    <section className="home-mfr-section" id="companies-directory" aria-labelledby="mfr-heading">
      <div className="page-container">
        {/* Section Header */}
        <div className="section-header text-center" style={{ marginBottom: '2rem' }}>
          <span className="section-tag">Enterprise Manufacturers</span>
          <h2 id="mfr-heading" className="section-title">
            Industry-Leading Hardware Brands &amp; Manufacturers
          </h2>
        </div>

        {/* Tab Controls */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
            marginBottom: '2rem',
          }}
          role="tablist"
          aria-label="Category showcase tabs"
        >
          {SHOWCASE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                className={`company-cat-pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                aria-selected={isActive}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Grid of Manufacturers */}
        <div className="home-mfr-grid">
          {displayCompanies.map((company) => {
            const initials = getInitials(company.name);

            return (
              <div key={company.id} className="home-mfr-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div
                    className="company-avatar"
                    style={{ width: '40px', height: '40px', fontSize: '0.95rem' }}
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3
                      style={{
                        fontSize: '0.95rem',
                        fontWeight: 700,
                        margin: 0,
                        color: 'var(--text-title)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                      title={company.name}
                    >
                      {company.name}
                    </h3>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: company.verificationStatus === 'verified' ? '#059669' : '#b45309',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.2rem',
                        fontWeight: 600,
                      }}
                    >
                      ✓ Verified
                    </span>
                  </div>
                </div>

                <p
                  style={{
                    fontSize: '0.8rem',
                    lineHeight: 1.45,
                    color: 'var(--text-muted)',
                    margin: '0 0 0.85rem 0',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    flexGrow: 1,
                  }}
                >
                  {company.description}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginBottom: '0.85rem' }}>
                  {company.equipmentCategories.slice(0, 2).map((cat) => (
                    <span
                      key={cat}
                      style={{
                        fontSize: '0.68rem',
                        padding: '0.15rem 0.45rem',
                        background: '#f1f5f9',
                        borderRadius: '4px',
                        color: '#475569',
                      }}
                    >
                      {getCategoryDisplayName(cat)}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingTop: '0.65rem',
                    borderTop: '1px solid var(--border-subtle)',
                    marginTop: 'auto',
                    fontSize: '0.78rem',
                  }}
                >
                  <a
                    href={company.productCategoryUrl || company.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: 'var(--brand-blue-cobalt)',
                      fontWeight: 600,
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                    }}
                    title={`Open official ${company.name} portal`}
                  >
                    <span>{company.productCategoryUrl ? 'Products' : 'Website'}</span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  <Link
                    href={`/categories?brand=${company.id}`}
                    style={{
                      color: 'var(--text-muted)',
                      textDecoration: 'none',
                      fontWeight: 500,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                    }}
                    title={`Rent ${company.name} equipment`}
                  >
                    <span>Rent Fleet</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All Directory CTA */}
        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <Link
            href="/companies"
            className="btn btn-primary btn-lg"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.85rem 1.75rem',
              fontWeight: 700,
            }}
          >
            <span>Explore Full Manufacturers Directory ({ALL_COMPANIES.length}+ Brands)</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
