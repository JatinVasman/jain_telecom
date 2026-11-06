'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Breadcrumb } from '../../components/Breadcrumb';
import {
  ALL_COMPANIES,
  CompanyItem,
  getCategoryDisplayName,
  getBrandsForCategory,
} from '../../lib/brand-data';

// Helper to get 2-character avatar initials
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

// Curated avatar gradient colors based on company slug
const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #0a4d97 0%, #00337e 100%)', // Cobalt Blue
  'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', // Sky Blue
  'linear-gradient(135deg, #0f766e 0%, #115e59 100%)', // Teal
  'linear-gradient(135deg, #374151 0%, #1f2937 100%)', // Charcoal Slate
  'linear-gradient(135deg, #4338ca 0%, #3730a3 100%)', // Indigo
  'linear-gradient(135deg, #b45309 0%, #92400e 100%)', // Amber Bronze
  'linear-gradient(135deg, #1e40af 0%, #172554 100%)', // Navy Blue
];

function getAvatarBackground(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return AVATAR_GRADIENTS[index] || 'linear-gradient(135deg, #0a4d97 0%, #00337e 100%)';
}

// Major Category Filters to display in toolbar
const DIRECTORY_CATEGORIES = [
  { id: 'all', label: 'All Categories', icon: '🏢' },
  { id: 'cctv-surveillance', label: 'CCTV & Surveillance', icon: '📹' },
  { id: 'batteries', label: 'Batteries & Storage', icon: '🔋' },
  { id: 'power-supplies', label: 'Inverters & UPS', icon: '⚡' },
  { id: 'solar-solutions', label: 'Solar & Energy', icon: '☀️' },
  { id: 'epabx-intercom-systems', label: 'EPABX & Telephony', icon: '📞' },
  { id: 'it-server-racks', label: 'IT & Server Racks', icon: '🗄️' },
  { id: 'networking-equipment', label: 'Networking Gear', icon: '🌐' },
  { id: 'storage-devices', label: 'Storage Systems', icon: '💾' },
  { id: 'cables-connectors', label: 'Structured Cabling', icon: '🔌' },
];

function CompaniesDirectoryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Read initial category and search query from URL parameters
  const initialCat = searchParams.get('category') || 'all';
  const initialQ = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCat);
  const [searchQuery, setSearchQuery] = useState<string>(initialQ);
  const [sortBy, setSortBy] = useState<'name_asc' | 'name_desc'>('name_asc');

  // Keep state in sync with URL
  useEffect(() => {
    const cat = searchParams.get('category') || 'all';
    setSelectedCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setSearchQuery(q);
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
    router.push('/companies', { scroll: false });
  };

  // Filtered and Sorted Companies
  const filteredCompanies = useMemo(() => {
    let list = [...ALL_COMPANIES];

    // Filter by category
    if (selectedCategory !== 'all') {
      list = list.filter((c) =>
        c.equipmentCategories.some(
          (cat) =>
            cat === selectedCategory ||
            (selectedCategory === 'networking-equipment' && cat === 'routers-switches') ||
            (selectedCategory === 'epabx-intercom-systems' && cat === 'epabx-exchange-intercom')
        )
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          (c.productTypes && c.productTypes.some((pt) => pt.toLowerCase().includes(q))) ||
          c.equipmentCategories.some((cat) =>
            getCategoryDisplayName(cat).toLowerCase().includes(q)
          )
      );
    }

    // Sort
    if (sortBy === 'name_asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'name_desc') {
      list.sort((a, b) => b.name.localeCompare(a.name));
    }

    return list;
  }, [selectedCategory, searchQuery, sortBy]);

  // Category counts for the toolbar pills
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: ALL_COMPANIES.length,
    };
    for (const cat of DIRECTORY_CATEGORIES) {
      if (cat.id === 'all') continue;
      counts[cat.id] = ALL_COMPANIES.filter((c) =>
        c.equipmentCategories.some(
          (item) =>
            item === cat.id ||
            (cat.id === 'networking-equipment' && item === 'routers-switches') ||
            (cat.id === 'epabx-intercom-systems' && item === 'epabx-exchange-intercom')
        )
      ).length;
    }
    return counts;
  }, []);

  return (
    <div className="page-container companies-page-container">
      {/* ── BREADCRUMB ─────────────────────────────────────────────────── */}
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Companies & Manufacturers', href: '/companies' },
          ...(selectedCategory !== 'all'
            ? [{ label: getCategoryDisplayName(selectedCategory) }]
            : []),
        ]}
      />

      {/* ── HERO BANNER ────────────────────────────────────────────────── */}
      <div className="companies-hero">
        <span className="companies-hero-tag">
          <span>🏭</span> Verified Manufacturer Directory
        </span>
        <h1 className="companies-hero-title">
          Explore Equipment Manufacturers &amp; Brands
        </h1>
        <p className="companies-hero-desc">
          Browse verified enterprise manufacturers across CCTV optics, power backup, solar energy systems,
          IP-PBX telephony, IT server racks, network hardware, and structured cabling. Access official corporate
          websites, direct product category portals, and explore available rental fleets in our catalog.
        </p>
      </div>

      {/* ── SEARCH & FILTER TOOLBAR ────────────────────────────────────── */}
      <div className="companies-toolbar">
        <div className="companies-toolbar-top">
          {/* Live Search Input */}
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
              placeholder="Search companies by name or equipment type..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              aria-label="Search companies and manufacturers"
            />
            {searchQuery && (
              <button
                type="button"
                className="companies-search-clear"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Sort Controls */}
          <div className="companies-sort-wrap">
            <label htmlFor="company-sort-select">Sort by:</label>
            <select
              id="company-sort-select"
              className="companies-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name_asc' | 'name_desc')}
            >
              <option value="name_asc">Company Name (A → Z)</option>
              <option value="name_desc">Company Name (Z → A)</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="companies-category-bar" role="tablist" aria-label="Filter companies by category">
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
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className="company-cat-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── RESULTS INFO & ACTIVE FILTERS ──────────────────────────────── */}
      <div className="companies-results-info">
        <div>
          Showing <strong>{filteredCompanies.length}</strong>{' '}
          {filteredCompanies.length === 1 ? 'manufacturer' : 'manufacturers'}
          {selectedCategory !== 'all' && (
            <span> in <strong>{getCategoryDisplayName(selectedCategory)}</strong></span>
          )}
          {searchQuery && (
            <span> matching &ldquo;<strong>{searchQuery}</strong>&rdquo;</span>
          )}
        </div>

        {(selectedCategory !== 'all' || searchQuery) && (
          <button
            type="button"
            className="company-btn company-btn-outline"
            style={{ padding: '0.25rem 0.65rem', fontSize: '0.8rem' }}
            onClick={handleClearFilters}
          >
            Clear All Filters ✕
          </button>
        )}
      </div>

      {/* ── COMPANY CARDS GRID ─────────────────────────────────────────── */}
      {filteredCompanies.length > 0 ? (
        <div className="companies-grid">
          {filteredCompanies.map((company) => {
            const initials = getInitials(company.name);
            const avatarBg = getAvatarBackground(company.id);

            return (
              <article key={company.id} className="company-card" id={`company-${company.id}`}>
                {/* Header: Logo / Avatar & Name */}
                <div className="company-card-header">
                  <div
                    className="company-avatar"
                    style={{ background: avatarBg }}
                    aria-hidden="true"
                  >
                    {initials}
                  </div>
                  <div className="company-title-wrap">
                    <h2 className="company-name" title={company.name}>
                      {company.name}
                    </h2>
                    <span
                      className={`company-verification-badge ${
                        company.verificationStatus === 'verified' ? 'verified' : 'unverified'
                      }`}
                      title={
                        company.verificationStatus === 'verified'
                          ? `Official URLs verified on ${company.lastVerifiedAt}`
                          : 'URL verified; external server requires browser authentication'
                      }
                    >
                      {company.verificationStatus === 'verified' ? (
                        <>
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          Verified Manufacturer
                        </>
                      ) : (
                        <>
                          <svg
                            width="11"
                            height="11"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                          </svg>
                          Pending Manual Check
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <p className="company-card-desc">{company.description}</p>

                {/* Categories */}
                <div className="company-categories-wrap" aria-label="Equipment categories">
                  {company.equipmentCategories.map((catSlug) => (
                    <button
                      key={catSlug}
                      type="button"
                      className="company-cat-tag"
                      onClick={() => handleCategoryChange(catSlug)}
                      title={`Filter by ${getCategoryDisplayName(catSlug)}`}
                    >
                      {getCategoryDisplayName(catSlug)}
                    </button>
                  ))}
                </div>

                {/* Product Types if present */}
                {company.productTypes && company.productTypes.length > 0 && (
                  <div className="company-product-types-wrap" aria-label="Equipment types">
                    {company.productTypes.slice(0, 3).map((pt) => (
                      <span key={pt} className="company-product-type-badge">
                        {pt}
                      </span>
                    ))}
                    {company.productTypes.length > 3 && (
                      <span className="company-product-type-badge">
                        +{company.productTypes.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                {/* Action Links */}
                <div className="company-actions">
                  {/* Official Corporate Website */}
                  <a
                    href={company.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="company-btn company-btn-secondary"
                    title={`Open official ${company.name} corporate website`}
                  >
                    <span>Official Website</span>
                    <span aria-hidden="true">↗</span>
                  </a>

                  {/* Direct Product / Category Page (Conditional: only when verified product URL exists) */}
                  {company.productCategoryUrl && (
                    <a
                      href={company.productCategoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="company-btn company-btn-primary"
                      title={`Open official ${company.name} equipment products catalog`}
                    >
                      <span>View Products</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}

                  {/* Catalog Exploration */}
                  <Link
                    href={`/categories?brand=${encodeURIComponent(company.id)}`}
                    className="company-btn company-btn-outline"
                    title={`Explore ${company.name} equipment in our rental catalog`}
                  >
                    <span>In Catalog</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* ── CLEAR EMPTY STATE ─────────────────────────────────────────── */
        <div className="companies-empty-state">
          <div className="companies-empty-icon" aria-hidden="true">
            🔍
          </div>
          <h2 className="companies-empty-title">No manufacturers found</h2>
          <p className="companies-empty-desc">
            We couldn’t find any equipment manufacturers matching &ldquo;<strong>{searchQuery}</strong>&rdquo;
            {selectedCategory !== 'all' ? ` in the ${getCategoryDisplayName(selectedCategory)} category` : ''}.
            Try checking your spelling or clearing filters to view all companies.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleClearFilters}
          >
            Clear Filters &amp; View All Manufacturers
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
          <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>
            Loading manufacturers directory...
          </div>
        </div>
      }
    >
      <CompaniesDirectoryContent />
    </Suspense>
  );
}
