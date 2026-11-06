'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Breadcrumb } from '../../components/Breadcrumb';
import { FilterPanel } from '../../components/FilterPanel';
import { ProductCard } from '../../components/ProductCard';
import { Pagination } from '../../components/Pagination';
import { HERO_CATEGORIES, FEATURED_PRODUCTS } from '../../lib/mock-data';
import {
  getBrandsForCategory,
  getBrandById,
  getBrandDisplayName,
  normalizeBrandId,
  getAllBrands,
  getCategoryDisplayName,
} from '../../lib/brand-data';

function CategoriesFilterContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Read initial category, search query, and brand filter from URL parameters
  const rawInitialCategory = searchParams.get('category') || searchParams.get('cat') || 'all';
  const initialCategory = rawInitialCategory === 'epabx-exchange-intercom' ? 'epabx-intercom-systems' : rawInitialCategory;
  const initialQuery = searchParams.get('q') || searchParams.get('search') || '';

  const initialBrands = useMemo(() => {
    const raw = searchParams.get('brand') || searchParams.get('brands') || '';
    if (!raw) return [];
    return raw
      .split(',')
      .map((b) => normalizeBrandId(b.trim()))
      .filter(Boolean);
  }, [searchParams]);

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>(
    searchParams.get('subcategory') || searchParams.get('subcat') || 'all',
  );
  const [transactionFilter, setTransactionFilter] = useState<string>(
    searchParams.get('transaction') || 'all',
  );
  const [systemTypeFilter, setSystemTypeFilter] = useState<string>(
    searchParams.get('systemType') || 'all',
  );
  const [acTypeFilter, setAcTypeFilter] = useState<string>(
    searchParams.get('acType') || 'all',
  );
  const [acTonnageFilter, setAcTonnageFilter] = useState<string>(
    searchParams.get('tonnage') || 'all',
  );
  const [purificationFilter, setPurificationFilter] = useState<string>(
    searchParams.get('purification') || 'all',
  );
  const [rackHeightFilter, setRackHeightFilter] = useState<string>(
    searchParams.get('rackHeight') || 'all',
  );

  const [selectedBrands, setSelectedBrands] = useState<string[]>(initialBrands);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(25000);
  const [sortBy, setSortBy] = useState<string>('popular');
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  // Sync state when URL params change (e.g. from navbar search or browser back/forward)
  useEffect(() => {
    const q = searchParams.get('q') || searchParams.get('search') || '';
    setSearchQuery(q);
  }, [searchParams]);

  useEffect(() => {
    const rawCat = searchParams.get('category') || searchParams.get('cat') || 'all';
    const cat = rawCat === 'epabx-exchange-intercom' ? 'epabx-intercom-systems' : rawCat;
    setSelectedCategory(cat);
  }, [searchParams]);

  useEffect(() => {
    setSelectedSubcategory(searchParams.get('subcategory') || searchParams.get('subcat') || 'all');
  }, [searchParams]);

  useEffect(() => {
    setTransactionFilter(searchParams.get('transaction') || 'all');
  }, [searchParams]);

  useEffect(() => {
    setSystemTypeFilter(searchParams.get('systemType') || 'all');
  }, [searchParams]);

  useEffect(() => {
    setAcTypeFilter(searchParams.get('acType') || 'all');
  }, [searchParams]);

  useEffect(() => {
    setAcTonnageFilter(searchParams.get('tonnage') || 'all');
  }, [searchParams]);

  useEffect(() => {
    setPurificationFilter(searchParams.get('purification') || 'all');
  }, [searchParams]);

  useEffect(() => {
    setRackHeightFilter(searchParams.get('rackHeight') || 'all');
  }, [searchParams]);

  useEffect(() => {
    const raw = searchParams.get('brand') || searchParams.get('brands') || '';
    if (!raw) {
      setSelectedBrands([]);
    } else {
      const parsed = raw
        .split(',')
        .map((b) => normalizeBrandId(b.trim()))
        .filter(Boolean);
      setSelectedBrands(parsed);
    }
  }, [searchParams]);

  const currentCategoryObj = useMemo(() => {
    if (selectedCategory === 'all') return null;
    return HERO_CATEGORIES.find((c) => c.slug === selectedCategory) || null;
  }, [selectedCategory]);

  // Available brands configured for the currently selected category
  const availableBrands = useMemo(() => {
    return getBrandsForCategory(selectedCategory);
  }, [selectedCategory]);

  // Dynamic result count for each brand in the active category under active non-brand filters
  const brandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    availableBrands.forEach((b) => {
      counts[b.id] = 0;
    });

    FEATURED_PRODUCTS.forEach((p) => {
      // Category match
      if (selectedCategory !== 'all' && p.categorySlug !== selectedCategory) {
        return;
      }
      // Subcategory match
      if (selectedSubcategory !== 'all' && p.subcategory !== selectedSubcategory) {
        return;
      }
      // Solar Rent vs Buy
      if (selectedCategory === 'solar-solutions' && transactionFilter !== 'all') {
        if (transactionFilter === 'rent' && p.transactionType === 'buy') return;
        if (transactionFilter === 'buy' && p.transactionType === 'rent') return;
      }
      // EPABX IP vs Analog
      if ((selectedCategory === 'epabx-intercom-systems' || selectedCategory === 'epabx-exchange-intercom') && systemTypeFilter !== 'all') {
        if (p.systemType !== systemTypeFilter) return;
      }
      // AC Type
      if (selectedCategory === 'air-conditioners' && acTypeFilter !== 'all') {
        if (p.acType !== acTypeFilter) return;
      }
      // AC Tonnage
      if (selectedCategory === 'air-conditioners' && acTonnageFilter !== 'all') {
        if (p.tonnage !== acTonnageFilter) return;
      }
      // Alkaline RO
      if (selectedCategory === 'alkaline-ro-water-purification' && purificationFilter !== 'all') {
        if (p.purificationType !== purificationFilter) return;
      }
      // IT Rack Form Factor
      if (selectedCategory === 'it-server-racks' && rackHeightFilter !== 'all') {
        if (rackHeightFilter === 'floor' && p.formFactor !== 'floor') return;
        if (rackHeightFilter === 'wall' && p.formFactor !== 'wall') return;
        if (rackHeightFilter === 'accessories' && p.formFactor !== 'accessories' && p.subcategory !== 'Rack Accessories & PDUs') return;
      }

      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q);
        if (!matchesQuery) return;
      }
      // Status match
      if (selectedStatus !== 'all' && p.availability !== selectedStatus) {
        return;
      }
      // Price range match
      if (p.dailyRate < minPrice || p.dailyRate > maxPrice) {
        return;
      }

      const pBrandId = normalizeBrandId(p.brandId || p.brand);
      if (pBrandId) {
        counts[pBrandId] = (counts[pBrandId] || 0) + 1;
      }
    });

    return counts;
  }, [
    availableBrands,
    selectedCategory,
    selectedSubcategory,
    transactionFilter,
    systemTypeFilter,
    acTypeFilter,
    acTonnageFilter,
    purificationFilter,
    rackHeightFilter,
    searchQuery,
    selectedStatus,
    minPrice,
    maxPrice,
  ]);

  // Handle Category Selection
  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    setSelectedSubcategory('all');
    setTransactionFilter('all');
    setSystemTypeFilter('all');
    setAcTypeFilter('all');
    setAcTonnageFilter('all');
    setPurificationFilter('all');
    setRackHeightFilter('all');

    // Prune selected brands if they don't exist in the newly selected category
    const validBrands =
      slug === 'all'
        ? getAllBrands().map((b) => b.id)
        : getBrandsForCategory(slug).map((b) => b.id);
    const prunedBrands = selectedBrands.filter((b) => validBrands.includes(b));
    setSelectedBrands(prunedBrands);

    const params = new URLSearchParams(searchParams.toString());
    if (slug === 'all') {
      params.delete('category');
      params.delete('cat');
    } else {
      params.set('category', slug);
      params.delete('cat');
    }

    // Reset subcategory and specific filters on category switch
    params.delete('subcategory');
    params.delete('subcat');
    params.delete('transaction');
    params.delete('systemType');
    params.delete('acType');
    params.delete('tonnage');
    params.delete('purification');
    params.delete('rackHeight');

    if (prunedBrands.length > 0) {
      params.set('brand', prunedBrands.join(','));
      params.delete('brands');
    } else {
      params.delete('brand');
      params.delete('brands');
    }

    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle Subcategory Selection
  const handleSubcategorySelect = (subcat: string) => {
    setSelectedSubcategory(subcat);
    const params = new URLSearchParams(searchParams.toString());
    if (subcat === 'all') {
      params.delete('subcategory');
      params.delete('subcat');
    } else {
      params.set('subcategory', subcat);
      params.delete('subcat');
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle Transaction Filter (Solar Rent vs Buy)
  const handleTransactionChange = (tx: string) => {
    setTransactionFilter(tx);
    const params = new URLSearchParams(searchParams.toString());
    if (tx === 'all') {
      params.delete('transaction');
    } else {
      params.set('transaction', tx);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle EPABX System Type Filter
  const handleSystemTypeChange = (type: string) => {
    setSystemTypeFilter(type);
    const params = new URLSearchParams(searchParams.toString());
    if (type === 'all') {
      params.delete('systemType');
    } else {
      params.set('systemType', type);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle AC Type Filter
  const handleAcTypeChange = (type: string) => {
    setAcTypeFilter(type);
    const params = new URLSearchParams(searchParams.toString());
    if (type === 'all') {
      params.delete('acType');
    } else {
      params.set('acType', type);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle AC Tonnage Filter
  const handleAcTonnageChange = (ton: string) => {
    setAcTonnageFilter(ton);
    const params = new URLSearchParams(searchParams.toString());
    if (ton === 'all') {
      params.delete('tonnage');
    } else {
      params.set('tonnage', ton);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle Purification Filter
  const handlePurificationChange = (pur: string) => {
    setPurificationFilter(pur);
    const params = new URLSearchParams(searchParams.toString());
    if (pur === 'all') {
      params.delete('purification');
    } else {
      params.set('purification', pur);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle Rack Height Filter
  const handleRackHeightChange = (height: string) => {
    setRackHeightFilter(height);
    const params = new URLSearchParams(searchParams.toString());
    if (height === 'all') {
      params.delete('rackHeight');
    } else {
      params.set('rackHeight', height);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Handle Brand Toggle (Multi-brand Selection)
  const handleBrandToggle = (brandId: string) => {
    const nextBrands = selectedBrands.includes(brandId)
      ? selectedBrands.filter((b) => b !== brandId)
      : [...selectedBrands, brandId];

    setSelectedBrands(nextBrands);

    const params = new URLSearchParams(searchParams.toString());
    if (nextBrands.length > 0) {
      params.set('brand', nextBrands.join(','));
      params.delete('brands');
    } else {
      params.delete('brand');
      params.delete('brands');
    }

    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Clear Brand Filters
  const handleClearBrands = () => {
    setSelectedBrands([]);
    const params = new URLSearchParams(searchParams.toString());
    params.delete('brand');
    params.delete('brands');
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Clear Search Query
  const handleClearSearch = () => {
    setSearchQuery('');
    const params = new URLSearchParams(searchParams.toString());
    params.delete('q');
    params.delete('search');
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  // Reset All Filters
  const handleReset = () => {
    setSelectedCategory('all');
    setSelectedSubcategory('all');
    setTransactionFilter('all');
    setSystemTypeFilter('all');
    setAcTypeFilter('all');
    setAcTonnageFilter('all');
    setPurificationFilter('all');
    setRackHeightFilter('all');
    setSelectedBrands([]);
    setSelectedStatus('all');
    setMinPrice(0);
    setMaxPrice(25000);
    setSortBy('popular');
    setSearchQuery('');
    setMobileFilterOpen(false);
    router.push('/categories', { scroll: false });
  };

  // Filter & sort products
  const filteredProducts = useMemo(() => {
    let list = [...FEATURED_PRODUCTS];

    // Filter by Category
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }

    // Filter by Subcategory
    if (selectedSubcategory !== 'all') {
      list = list.filter((p) => p.subcategory === selectedSubcategory);
    }

    // Filter by Solar Rent vs Buy
    if (selectedCategory === 'solar-solutions' && transactionFilter !== 'all') {
      if (transactionFilter === 'rent') {
        list = list.filter((p) => p.transactionType === 'rent' || p.transactionType === 'both');
      } else if (transactionFilter === 'buy') {
        list = list.filter((p) => p.transactionType === 'buy' || p.transactionType === 'both');
      }
    }

    // Filter by EPABX IP vs Analog
    if ((selectedCategory === 'epabx-intercom-systems' || selectedCategory === 'epabx-exchange-intercom') && systemTypeFilter !== 'all') {
      list = list.filter((p) => p.systemType === systemTypeFilter);
    }

    // Filter by AC Type
    if (selectedCategory === 'air-conditioners' && acTypeFilter !== 'all') {
      list = list.filter((p) => p.acType === acTypeFilter);
    }

    // Filter by AC Tonnage
    if (selectedCategory === 'air-conditioners' && acTonnageFilter !== 'all') {
      list = list.filter((p) => p.tonnage === acTonnageFilter);
    }

    // Filter by Alkaline RO vs Standard RO
    if (selectedCategory === 'alkaline-ro-water-purification' && purificationFilter !== 'all') {
      list = list.filter((p) => p.purificationType === purificationFilter);
    }

    // Filter by IT Rack Height / Form Factor
    if (selectedCategory === 'it-server-racks' && rackHeightFilter !== 'all') {
      if (rackHeightFilter === 'floor') {
        list = list.filter((p) => p.formFactor === 'floor');
      } else if (rackHeightFilter === 'wall') {
        list = list.filter((p) => p.formFactor === 'wall');
      } else if (rackHeightFilter === 'accessories') {
        list = list.filter(
          (p) => p.formFactor === 'accessories' || p.subcategory === 'Rack Accessories & PDUs',
        );
      }
    }

    // Filter by Brand (Multi-brand selection: matches any selected brand)
    if (selectedBrands.length > 0) {
      list = list.filter((p) => {
        const pBrandId = normalizeBrandId(p.brandId || p.brand);
        return selectedBrands.includes(pBrandId);
      });
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          p.description.toLowerCase().includes(q),
      );
    }

    // Filter by Status
    if (selectedStatus !== 'all') {
      list = list.filter((p) => p.availability === selectedStatus);
    }

    // Filter by Price Range
    if (minPrice > 0) {
      list = list.filter((p) => p.dailyRate >= minPrice);
    }
    if (maxPrice < 25000) {
      list = list.filter((p) => p.dailyRate <= maxPrice);
    }

    // Sort
    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.dailyRate - b.dailyRate);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.dailyRate - a.dailyRate);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [
    selectedCategory,
    selectedSubcategory,
    transactionFilter,
    systemTypeFilter,
    acTypeFilter,
    acTonnageFilter,
    purificationFilter,
    rackHeightFilter,
    selectedBrands,
    searchQuery,
    selectedStatus,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  // Details if a single brand is currently selected
  const singleBrandInfo = useMemo(() => {
    if (selectedBrands.length === 1) {
      return getBrandById(selectedBrands[0]);
    }
    return null;
  }, [selectedBrands]);

  // Active filter count for mobile badge
  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedSubcategory !== 'all' ? 1 : 0) +
    (transactionFilter !== 'all' ? 1 : 0) +
    (systemTypeFilter !== 'all' ? 1 : 0) +
    (acTypeFilter !== 'all' ? 1 : 0) +
    (acTonnageFilter !== 'all' ? 1 : 0) +
    (purificationFilter !== 'all' ? 1 : 0) +
    (rackHeightFilter !== 'all' ? 1 : 0) +
    selectedBrands.length +
    (selectedStatus !== 'all' ? 1 : 0) +
    (searchQuery ? 1 : 0);

  return (
    <div className="page-container catalog-page-container" style={{ paddingBottom: '4rem' }}>
      {/* ── BREADCRUMB ─────────────────────────────────────────────────── */}
      <Breadcrumb
        items={[
          { label: 'Categories', href: '/categories' },
          ...(currentCategoryObj ? [{ label: currentCategoryObj.name }] : []),
          ...(selectedSubcategory !== 'all' ? [{ label: selectedSubcategory }] : []),
        ]}
      />

      {/* ── SECTION HEADER ─────────────────────────────────────────────── */}
      <div className="section-header" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.35rem' }}>
          {currentCategoryObj && (
            <span style={{ fontSize: '2rem', lineHeight: 1 }} aria-hidden="true">
              {currentCategoryObj.icon}
            </span>
          )}
          <h1 className="section-title" style={{ marginBottom: 0 }}>
            {currentCategoryObj ? `${currentCategoryObj.name} Rentals` : 'All Equipment Rentals'}
          </h1>
        </div>
        <p className="section-desc" style={{ maxWidth: '820px' }}>
          {currentCategoryObj
            ? currentCategoryObj.description
            : 'Browse and filter our verified fleet of enterprise telecom, solar systems, 4K surveillance optics, alkaline RO, server racks, and power storage ready for rental.'}
        </p>
      </div>

      {/* ── CATEGORY QUICK PILLS FILTER ─────────────────────────────────── */}
      <div className="category-quick-pills-bar" role="tablist" aria-label="Category filter tabs">
        <button
          type="button"
          className={`cat-pill-btn ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => handleCategorySelect('all')}
          role="tab"
          aria-selected={selectedCategory === 'all'}
        >
          <span>🏷️</span>
          <span>All Equipment</span>
        </button>

        {HERO_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              className={`cat-pill-btn ${isActive ? 'active' : ''}`}
              onClick={() => handleCategorySelect(cat.slug)}
              role="tab"
              aria-selected={isActive}
            >
              <span>{cat.icon}</span>
              <span>{cat.shortName || cat.name.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* ── SUBCATEGORY QUICK CHIPS (When category has subcategories) ──── */}
      {currentCategoryObj && currentCategoryObj.subcategories && currentCategoryObj.subcategories.length > 0 && (
        <div className="subcategory-quick-chips-bar" role="tablist" aria-label="Subcategory filter chips">
          <button
            type="button"
            className={`cat-subchip-btn ${selectedSubcategory === 'all' ? 'active' : ''}`}
            onClick={() => handleSubcategorySelect('all')}
            role="tab"
            aria-selected={selectedSubcategory === 'all'}
          >
            All {currentCategoryObj.shortName || currentCategoryObj.name}
          </button>
          {currentCategoryObj.subcategories.map((subcat) => {
            const isActive = selectedSubcategory === subcat;
            return (
              <button
                key={subcat}
                type="button"
                className={`cat-subchip-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleSubcategorySelect(subcat)}
                role="tab"
                aria-selected={isActive}
              >
                {subcat}
              </button>
            );
          })}
        </div>
      )}

      {/* ── CATEGORY MODE TOGGLE: SOLAR RENT VS BUY ─────────────────────── */}
      {selectedCategory === 'solar-solutions' && (
        <div className="category-mode-toggle-group" style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`btn-category-mode ${transactionFilter === 'all' ? 'active' : ''}`}
            onClick={() => handleTransactionChange('all')}
          >
            ☀️ All Solar Solutions
          </button>
          <button
            type="button"
            className={`btn-category-mode ${transactionFilter === 'rent' ? 'active' : ''}`}
            onClick={() => handleTransactionChange('rent')}
          >
            🔄 Solar Rental Fleet
          </button>
          <button
            type="button"
            className={`btn-category-mode ${transactionFilter === 'buy' ? 'active' : ''}`}
            onClick={() => handleTransactionChange('buy')}
          >
            🏷️ Solar Purchase / Turnkey
          </button>
        </div>
      )}

      {/* ── CATEGORY MODE TOGGLE: EPABX IP VS ANALOG ────────────────────── */}
      {(selectedCategory === 'epabx-intercom-systems' || selectedCategory === 'epabx-exchange-intercom') && (
        <div className="category-mode-toggle-group" style={{ marginBottom: '1.25rem' }}>
          <button
            type="button"
            className={`btn-category-mode ${systemTypeFilter === 'all' ? 'active' : ''}`}
            onClick={() => handleSystemTypeChange('all')}
          >
            ☎️ All PBX &amp; Intercom
          </button>
          <button
            type="button"
            className={`btn-category-mode ${systemTypeFilter === 'ip' ? 'active' : ''}`}
            onClick={() => handleSystemTypeChange('ip')}
          >
            🌐 IP-Based PBX &amp; VoIP
          </button>
          <button
            type="button"
            className={`btn-category-mode ${systemTypeFilter === 'analog' ? 'active' : ''}`}
            onClick={() => handleSystemTypeChange('analog')}
          >
            📟 Traditional / Analog PBX
          </button>
        </div>
      )}

      {/* ── CATEGORY MANUFACTURERS SHOWCASE RIBBON ───────────────────────── */}
      {selectedCategory !== 'all' && availableBrands.length > 0 && (
        <div className="category-mfr-ribbon">
          <div className="category-mfr-header">
            <span className="category-mfr-title">
              <span>🏭</span>
              <span>Manufacturers in {currentCategoryObj?.name || 'Category'} ({availableBrands.length})</span>
            </span>
            <Link
              href={`/companies?category=${selectedCategory}`}
              style={{
                fontSize: '0.8rem',
                color: 'var(--brand-blue-cobalt)',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
              }}
            >
              <span>Explore All in Directory</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="category-mfr-chips">
            {availableBrands.map((brand) => {
              const isSelected = selectedBrands.includes(brand.id);
              return (
                <button
                  key={brand.id}
                  type="button"
                  className={`category-mfr-chip ${isSelected ? 'active' : ''}`}
                  onClick={() => handleBrandToggle(brand.id)}
                  title={`Filter by ${brand.name}`}
                >
                  <span>{brand.name}</span>
                  {brand.verificationStatus === 'verified' && (
                    <span style={{ fontSize: '0.7rem', color: isSelected ? '#ffffff' : '#059669' }}>✓</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── MOBILE FILTER TRIGGER BAR ──────────────────────────────────── */}
      <div className="mobile-filter-bar">
        <button
          type="button"
          className="mobile-filter-trigger-btn"
          onClick={() => setMobileFilterOpen(true)}
          aria-label="Open filter menu"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          <span>Filter &amp; Brands</span>
          {activeFilterCount > 0 && (
            <span
              style={{
                background: 'var(--accent-primary)',
                color: '#ffffff',
                fontSize: '0.75rem',
                padding: '0.1rem 0.5rem',
                borderRadius: '10px',
                fontWeight: 700,
              }}
            >
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* ── MAIN CATALOG FILTER LAYOUT ──────────────────────────────────── */}
      <div className="catalog-layout">
        {/* Left Column: Filter Sidebar (Desktop) */}
        <div className="desktop-only-filter-panel">
          <FilterPanel
            selectedCategory={selectedCategory}
            onCategoryChange={handleCategorySelect}
            selectedSubcategory={selectedSubcategory}
            onSubcategoryChange={handleSubcategorySelect}
            transactionFilter={transactionFilter}
            onTransactionChange={handleTransactionChange}
            systemTypeFilter={systemTypeFilter}
            onSystemTypeChange={handleSystemTypeChange}
            acTypeFilter={acTypeFilter}
            onAcTypeChange={handleAcTypeChange}
            acTonnageFilter={acTonnageFilter}
            onAcTonnageChange={handleAcTonnageChange}
            purificationFilter={purificationFilter}
            onPurificationChange={handlePurificationChange}
            rackHeightFilter={rackHeightFilter}
            onRackHeightChange={handleRackHeightChange}
            selectedBrands={selectedBrands}
            onBrandToggle={handleBrandToggle}
            onClearBrands={handleClearBrands}
            availableBrands={availableBrands}
            brandCounts={brandCounts}
            selectedStatus={selectedStatus}
            onStatusChange={setSelectedStatus}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onPriceChange={(min, max) => {
              setMinPrice(min);
              setMaxPrice(max);
            }}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onReset={handleReset}
          />
        </div>

        {/* Right Column: Search Toolbar & Equipment Grid */}
        <div>
          {/* Active Brand Information Banner (when 1 brand is filtered) */}
          {singleBrandInfo && (
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(10, 77, 151, 0.05) 0%, rgba(2, 132, 199, 0.08) 100%)',
                border: '1px solid #bfdbfe',
                borderRadius: 'var(--radius-md)',
                padding: '1.15rem 1.35rem',
                marginBottom: '1.25rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <div style={{ flex: '1 1 320px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, color: 'var(--text-title)', fontSize: '1.05rem' }}>
                    🏢 {singleBrandInfo.name}
                  </span>
                  <span
                    className={`company-verification-badge ${
                      singleBrandInfo.verificationStatus === 'verified' ? 'verified' : 'unverified'
                    }`}
                    style={{ fontSize: '0.72rem', padding: '0.15rem 0.5rem' }}
                  >
                    {singleBrandInfo.verificationStatus === 'verified'
                      ? '✓ Verified Manufacturer'
                      : 'Pending Manual Check'}
                  </span>
                  <span
                    className="status-badge available"
                    style={{ fontSize: '0.72rem', padding: '0.15rem 0.45rem' }}
                  >
                    {filteredProducts.length} Rental Fleet Unit{filteredProducts.length === 1 ? '' : 's'}
                  </span>
                </div>

                {singleBrandInfo.description && (
                  <p style={{ margin: '0 0 0.6rem 0', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                    {singleBrandInfo.description}
                  </p>
                )}

                {/* Categories */}
                {singleBrandInfo.equipmentCategories && singleBrandInfo.equipmentCategories.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                    {singleBrandInfo.equipmentCategories.map((cSlug) => (
                      <span
                        key={cSlug}
                        style={{
                          fontSize: '0.7rem',
                          background: '#ffffff',
                          border: '1px solid #cbd5e1',
                          padding: '0.1rem 0.45rem',
                          borderRadius: '4px',
                          color: '#475569',
                        }}
                      >
                        {getCategoryDisplayName(cSlug)}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                {singleBrandInfo.officialWebsiteUrl && (
                  <a
                    href={singleBrandInfo.officialWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{
                      fontSize: '0.8rem',
                      padding: '0.4rem 0.75rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      background: '#ffffff',
                    }}
                    title={`Open official ${singleBrandInfo.name} corporate website`}
                  >
                    <span>Website</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                {singleBrandInfo.productCategoryUrl && (
                  <a
                    href={singleBrandInfo.productCategoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{
                      fontSize: '0.8rem',
                      padding: '0.4rem 0.75rem',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                    title={`Open official ${singleBrandInfo.name} product catalog`}
                  >
                    <span>View Products</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}

                <Link
                  href={`/companies#company-${singleBrandInfo.id}`}
                  className="btn btn-outline btn-sm"
                  style={{
                    fontSize: '0.8rem',
                    padding: '0.4rem 0.75rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    background: '#ffffff',
                  }}
                  title="View manufacturer profile in companies directory"
                >
                  <span>Directory</span>
                  <span aria-hidden="true">→</span>
                </Link>

                <button
                  type="button"
                  onClick={handleClearBrands}
                  className="btn btn-outline btn-sm"
                  style={{
                    fontSize: '0.8rem',
                    padding: '0.4rem 0.6rem',
                    color: 'var(--text-muted)',
                    background: 'transparent',
                    borderColor: 'transparent',
                  }}
                  title="Clear brand filter"
                  aria-label="Clear brand filter"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Results Toolbar */}
          <div className="catalog-results-toolbar">
            <div className="catalog-count-info" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.95rem', marginRight: '0.35rem' }}>
                Equipment ({filteredProducts.length})
              </span>

              {/* Category Filter Badge */}
              {selectedCategory !== 'all' && currentCategoryObj && (
                <span className="catalog-active-filter-badge">
                  Category: {currentCategoryObj.name}
                  <button
                    type="button"
                    onClick={() => handleCategorySelect('all')}
                    aria-label="Remove category filter"
                  >
                    ✕
                  </button>
                </span>
              )}

              {/* Subcategory Filter Badge */}
              {selectedSubcategory !== 'all' && (
                <span className="catalog-active-filter-badge">
                  Subcat: {selectedSubcategory}
                  <button
                    type="button"
                    onClick={() => handleSubcategorySelect('all')}
                    aria-label="Remove subcategory filter"
                  >
                    ✕
                  </button>
                </span>
              )}

              {/* Transaction Mode Badge */}
              {selectedCategory === 'solar-solutions' && transactionFilter !== 'all' && (
                <span className="catalog-active-filter-badge">
                  Mode: {transactionFilter === 'rent' ? 'Rental Fleet' : 'Purchase / Turnkey'}
                  <button
                    type="button"
                    onClick={() => handleTransactionChange('all')}
                    aria-label="Remove transaction mode filter"
                  >
                    ✕
                  </button>
                </span>
              )}

              {/* System Type Badge */}
              {(selectedCategory === 'epabx-intercom-systems' || selectedCategory === 'epabx-exchange-intercom') && systemTypeFilter !== 'all' && (
                <span className="catalog-active-filter-badge">
                  Type: {systemTypeFilter === 'ip' ? 'IP PBX / VoIP' : 'Analog / Hybrid'}
                  <button
                    type="button"
                    onClick={() => handleSystemTypeChange('all')}
                    aria-label="Remove system type filter"
                  >
                    ✕
                  </button>
                </span>
              )}

              {/* Brand Filter Badges */}
              {selectedBrands.map((bId) => (
                <span key={bId} className="catalog-active-filter-badge">
                  Brand: {getBrandDisplayName(bId)}
                  <button
                    type="button"
                    onClick={() => handleBrandToggle(bId)}
                    aria-label={`Remove ${getBrandDisplayName(bId)} brand filter`}
                  >
                    ✕
                  </button>
                </span>
              ))}

              {selectedBrands.length > 1 && (
                <button
                  type="button"
                  onClick={handleClearBrands}
                  className="btn-filter-clear-inline"
                  style={{ marginLeft: '0.25rem' }}
                >
                  Clear Brands
                </button>
              )}

              {/* Search Filter Badge */}
              {searchQuery && (
                <span className="catalog-active-filter-badge">
                  Search: &ldquo;{searchQuery}&rdquo;
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Remove search filter"
                  >
                    ✕
                  </button>
                </span>
              )}
            </div>

            {/* In-Grid Search */}
            <div className="catalog-toolbar-search">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                placeholder="Search equipment or brand..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="catalog-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  aria-label="Clear search input"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <>
              <div className="product-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div style={{ marginTop: '2.5rem' }}>
                <Pagination />
              </div>
            </>
          ) : (
            <div className="catalog-no-results">
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>🔍</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-title)', marginBottom: '0.5rem' }}>
                No equipment matching your criteria
              </h3>
              <p
                style={{
                  color: 'var(--text-muted)',
                  fontSize: '0.9rem',
                  marginBottom: '1.5rem',
                  maxWidth: '460px',
                  margin: '0 auto 1.5rem',
                  lineHeight: 1.6,
                }}
              >
                {selectedBrands.length > 0
                  ? `No verified equipment found from ${selectedBrands
                      .map((b) => getBrandDisplayName(b))
                      .join(', ')} in ${
                      currentCategoryObj ? currentCategoryObj.name : 'this category'
                    }. Try clearing your brand selection or browsing all equipment.`
                  : 'Try adjusting your price range, clearing keywords, or selecting a different equipment category.'}
              </p>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                {selectedBrands.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleClearBrands}
                  >
                    Clear Brand Filters
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleReset}
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── MOBILE FILTER DRAWER OVERLAY ───────────────────────────────── */}
      {mobileFilterOpen && (
        <div
          className="mobile-filter-drawer-backdrop"
          onClick={() => setMobileFilterOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Equipment Filters"
        >
          <div
            className="mobile-filter-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-filter-drawer-header">
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-title)', margin: 0 }}>
                Filter Equipment
              </h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                }}
                aria-label="Close filters"
              >
                ✕
              </button>
            </div>
            <div className="mobile-filter-drawer-body">
              <FilterPanel
                selectedCategory={selectedCategory}
                onCategoryChange={handleCategorySelect}
                selectedSubcategory={selectedSubcategory}
                onSubcategoryChange={handleSubcategorySelect}
                transactionFilter={transactionFilter}
                onTransactionChange={handleTransactionChange}
                systemTypeFilter={systemTypeFilter}
                onSystemTypeChange={handleSystemTypeChange}
                acTypeFilter={acTypeFilter}
                onAcTypeChange={handleAcTypeChange}
                acTonnageFilter={acTonnageFilter}
                onAcTonnageChange={handleAcTonnageChange}
                purificationFilter={purificationFilter}
                onPurificationChange={handlePurificationChange}
                rackHeightFilter={rackHeightFilter}
                onRackHeightChange={handleRackHeightChange}
                selectedBrands={selectedBrands}
                onBrandToggle={handleBrandToggle}
                onClearBrands={handleClearBrands}
                availableBrands={availableBrands}
                brandCounts={brandCounts}
                selectedStatus={selectedStatus}
                onStatusChange={setSelectedStatus}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onPriceChange={(min, max) => {
                  setMinPrice(min);
                  setMaxPrice(max);
                }}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onReset={handleReset}
              />
            </div>
            <div className="mobile-filter-drawer-footer">
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1, fontSize: '0.85rem' }}
                onClick={handleReset}
              >
                Reset All
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 2, fontSize: '0.85rem' }}
                onClick={() => setMobileFilterOpen(false)}
              >
                Apply Filters ({filteredProducts.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<div className="page-container" style={{ padding: '3rem 1rem' }}><p>Loading filter catalog...</p></div>}>
      <CategoriesFilterContent />
    </Suspense>
  );
}
