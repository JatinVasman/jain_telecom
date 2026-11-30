'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Breadcrumb } from '../../components/Breadcrumb';
import {
  ALL_COMPANIES,
  getCategoryDisplayName,
} from '../../lib/brand-data';

function getInitials(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9 ]/g, '').trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CO';
  if (parts.length === 1) {
    return (parts[0] || '').slice(0, 2).toUpperCase();
  }
  return (((parts[0] || '')[0] || '') + ((parts[1] || '')[0] || '')).toUpperCase() || 'CO';
}

const DIRECTORY_CATEGORIES = [
  { id: 'all', label: 'All Brands' },
  { id: 'cctv-surveillance', label: 'CCTV & Surveillance' },
  { id: 'networking-equipment', label: 'Networking' },
  { id: 'routers-switches', label: 'Routers & Switches' },
  { id: 'cables-connectors', label: 'Cables & Connectors' },
  { id: 'storage-devices', label: 'Storage Devices' },
  { id: 'computer-accessories', label: 'Accessories' },
  { id: 'power-supplies', label: 'Inverters & UPS' },
  { id: 'batteries', label: 'Batteries' },
  { id: 'solar-solutions', label: 'Solar Solutions' },
  { id: 'epabx-intercom-systems', label: 'EPABX & Intercom' },
  { id: 'televisions', label: 'Displays & TVs' },
  { id: 'air-conditioners', label: 'Air Conditioners' },
  { id: 'alkaline-ro-water-purification', label: 'Alkaline RO' },
  { id: 'emergency-lights', label: 'Emergency Lights' },
  { id: 'it-server-racks', label: 'IT & Server Racks' },
];

function matchesCategory(companyCats: string[], targetCat: string): boolean {
  if (targetCat === 'all') return true;
  return companyCats.some(
    (cat) =>
      cat === targetCat ||
      (targetCat === 'epabx-intercom-systems' && cat === 'epabx-exchange-intercom'),
  );
}

function CompaniesDirectoryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCat = searchParams.get('category') || 'all';
  const initialQ = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>(initialQ);
  const [sortBy, setSortBy] = useState<'name_asc' | 'name_desc'>('name_asc');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);

  useEffect(() => {
    const rawCat = searchParams.get('category') || 'all';
    setSelectedCategory(
      rawCat === 'epabx-exchange-intercom' ? 'epabx-intercom-systems' : rawCat,
    );
  }, [searchParams]);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    const params = new URLSearchParams(searchParams.toString());
    if (catId === 'all') {
      params.delete('category');
    } else {
      params.set('category', catId);
    }
    const newUrl = params.toString() ? `/companies?${params.toString()}` : '/companies';
    router.push(newUrl, { scroll: false });
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) {
      params.set('q', value.trim());
    } else {
      params.delete('q');
    }
    const newUrl = params.toString() ? `/companies?${params.toString()}` : '/companies';
    router.push(newUrl, { scroll: false });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setVerifiedOnly(false);
    router.push('/companies', { scroll: false });
  };

  const filteredCompanies = useMemo(() => {
    let list = [...ALL_COMPANIES];

    if (selectedCategory !== 'all') {
      list = list.filter((c) => matchesCategory(c.equipmentCategories, selectedCategory));
    }

    if (verifiedOnly) {
      list = list.filter((c) => c.verificationStatus === 'verified');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          (c.productTypes && c.productTypes.some((pt) => pt.toLowerCase().includes(q))) ||
          c.equipmentCategories.some((cat) =>
            getCategoryDisplayName(cat).toLowerCase().includes(q),
          ),
      );
    }

    if (sortBy === 'name_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list.sort((a, b) => b.name.localeCompare(a.name));
    }

    return list;
  }, [selectedCategory, searchQuery, sortBy, verifiedOnly]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: ALL_COMPANIES.length,
    };
    for (const cat of DIRECTORY_CATEGORIES) {
      if (cat.id === 'all') continue;
      counts[cat.id] = ALL_COMPANIES.filter((c) =>
        matchesCategory(c.equipmentCategories, cat.id),
      ).length;
    }
    return counts;
  }, []);

  const hasActiveFilter = selectedCategory !== 'all' || Boolean(searchQuery.trim()) || verifiedOnly;

  return (
    <div className="page-container companies-page-container">
      <Breadcrumb
        items={[
          { label: 'Manufacturers', href: '/companies' },
          ...(selectedCategory !== 'all'
            ? [{ label: getCategoryDisplayName(selectedCategory) }]
            : []),
        ]}
      />

      {/* ── DIRECTORY HEADER ───────────────────────────────────────────── */}
      <header className="companies-hero">
        <div className="companies-hero-row">
          <div>
            <h1 className="companies-hero-title">Manufacturers &amp; Brands Directory</h1>
            <p className="companies-hero-desc">
              Official enterprise OEMs and hardware partners across surveillance, power backup,
              solar systems, unified telephony, networking, and data infrastructure.
            </p>
          </div>
          <div className="companies-hero-meta" aria-label="Directory summary">
            <div className="companies-meta-item">
              <span className="companies-meta-value">{ALL_COMPANIES.length}</span>
              <span className="companies-meta-label">Listed Brands</span>
            </div>
            <div className="companies-meta-divider" aria-hidden="true" />
            <div className="companies-meta-item">
              <span className="companies-meta-value">{DIRECTORY_CATEGORIES.length - 1}</span>
              <span className="companies-meta-label">Categories</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── FILTER & SEARCH TOOLBAR ────────────────────────────────────── */}
      <section className="companies-toolbar" aria-label="Directory filters">
        <div className="companies-toolbar-top">
          <div className="companies-search-wrap">
            <span className="companies-search-icon" aria-hidden="true">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              className="companies-search-input"
              placeholder="Search by brand name, category, or product type..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              aria-label="Search manufacturers and brands"
            />
            {searchQuery && (
              <button
                type="button"
                className="companies-search-clear"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          <div className="companies-controls-group">
            <label className="companies-verified-toggle">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
              />
              <span>Verified only</span>
            </label>

            <div className="companies-sort-wrap">
              <label htmlFor="company-sort-select">Sort</label>
              <select
                id="company-sort-select"
                className="companies-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name_asc' | 'name_desc')}
              >
                <option value="name_asc">Name (A → Z)</option>
                <option value="name_desc">Name (Z → A)</option>
              </select>
            </div>
          </div>
        </div>

        <div
          className="companies-category-bar"
          role="tablist"
          aria-label="Filter manufacturers by category"
        >
          {DIRECTORY_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;
            return (
              <button
                key={cat.id}
                type="button"
                className={`company-cat-pill ${isActive ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
                role="tab"
                aria-selected={isActive}
              >
                <span>{cat.label}</span>
                <span className="company-cat-count">{count}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── RESULTS SUMMARY BAR ────────────────────────────────────────── */}
      <div className="companies-results-info">
        <div>
          Showing <strong>{filteredCompanies.length}</strong>{' '}
          {filteredCompanies.length === 1 ? 'manufacturer' : 'manufacturers'}
          {selectedCategory !== 'all' && (
            <span>
              {' '}
              in <strong>{getCategoryDisplayName(selectedCategory)}</strong>
            </span>
          )}
          {searchQuery && (
            <span>
              {' '}
              matching &ldquo;<strong>{searchQuery}</strong>&rdquo;
            </span>
          )}
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            className="companies-reset-link"
            onClick={handleClearFilters}
          >
            Reset filters
          </button>
        )}
      </div>

      {/* ── DIRECTORY GRID ─────────────────────────────────────────────── */}
      {filteredCompanies.length > 0 ? (
        <div className="companies-grid">
          {filteredCompanies.map((company) => {
            const initials = getInitials(company.name);
            const primaryCat =
              selectedCategory !== 'all'
                ? selectedCategory
                : company.equipmentCategories[0] || '';
            const enquireHref = primaryCat
              ? `/categories?category=${encodeURIComponent(primaryCat)}&brand=${encodeURIComponent(company.id)}`
              : `/categories?brand=${encodeURIComponent(company.id)}`;

            return (
              <article key={company.id} className="company-card" id={`company-${company.id}`}>
                <div className="company-card-header">
                  <div className="company-avatar" aria-hidden="true">
                    {initials}
                  </div>

                  <div className="company-title-wrap">
                    <div className="company-title-row">
                      <h2 className="company-name" title={company.name}>
                        {company.name}
                      </h2>
                      <span
                        className={`company-status-dot ${
                          company.verificationStatus === 'verified' ? 'verified' : 'pending'
                        }`}
                        title={
                          company.verificationStatus === 'verified'
                            ? `Verified (${company.lastVerifiedAt})`
                            : 'Verification pending'
                        }
                      >
                        {company.verificationStatus === 'verified' ? 'Verified' : 'Pending'}
                      </span>
                    </div>

                    <div className="company-categories-inline">
                      {company.equipmentCategories.map((catSlug) => (
                        <button
                          key={catSlug}
                          type="button"
                          className="company-cat-tag"
                          onClick={() => handleCategoryChange(catSlug)}
                        >
                          {getCategoryDisplayName(catSlug)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="company-card-desc">{company.description}</p>

                {company.productTypes && company.productTypes.length > 0 && (
                  <p className="company-specialties">
                    <span>Focus:</span> {company.productTypes.slice(0, 3).join(' · ')}
                    {company.productTypes.length > 3
                      ? ` (+${company.productTypes.length - 3})`
                      : ''}
                  </p>
                )}

                <div className="company-actions">
                  <a
                    href={company.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="company-btn company-btn-secondary"
                    title={`Open official ${company.name} website`}
                  >
                    <span>Website</span>
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="7" y1="17" x2="17" y2="7" />
                      <polyline points="7 7 17 7 17 17" />
                    </svg>
                  </a>

                  {company.productCategoryUrl && (
                    <a
                      href={company.productCategoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="company-btn company-btn-primary"
                      title={`Open official ${company.name} products portal`}
                    >
                      <span>Products</span>
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="7" y1="17" x2="17" y2="7" />
                        <polyline points="7 7 17 7 17 17" />
                      </svg>
                    </a>
                  )}

                  <Link
                    href={enquireHref}
                    className="company-btn company-btn-outline"
                    title={`Enquire about ${company.name} equipment`}
                  >
                    <span>Enquire</span>
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="companies-empty-state">
          <div className="companies-empty-icon" aria-hidden="true">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <h2 className="companies-empty-title">No matching manufacturers</h2>
          <p className="companies-empty-desc">
            No manufacturers matched your current filter criteria. Clear filters to view all{' '}
            {ALL_COMPANIES.length} brands.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleClearFilters}>
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>
            Loading manufacturers directory...
          </div>
        </div>
      }
    >
      <CompaniesDirectoryContent />
    </Suspense>
  );
}
