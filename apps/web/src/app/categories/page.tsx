'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Breadcrumb } from '../../components/Breadcrumb';
import { EnquirySuccess, FormError, HoneypotField } from '../../components/EnquiryFormParts';
import { submitEnquiry } from '../../services/enquiry.service';
import { HERO_CATEGORIES } from '../../lib/mock-data';
import {
  ALL_COMPANIES,
  getBrandsForCategory,
  getBrandById,
  normalizeBrandId,
  getAllBrands,
  getCategoryDisplayName,
} from '../../lib/brand-data';

interface EnquiryFormState {
  name: string;
  email: string;
  phone: string;
  company: string;
  subcategory: string;
  brand: string;
  requirementType: string;
  quantity: string;
  message: string;
}

interface EnquiryFormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

function CategoriesFilterContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Derive active filters directly from URL searchParams (single source of truth)
  const rawCategory = searchParams.get('category') || searchParams.get('cat') || 'all';
  const selectedCategory =
    rawCategory === 'epabx-exchange-intercom' ? 'epabx-intercom-systems' : rawCategory;
  const selectedSubcategory =
    searchParams.get('subcategory') || searchParams.get('subcat') || 'all';
  const transactionFilter = searchParams.get('transaction') || 'all';
  const systemTypeFilter = searchParams.get('systemType') || 'all';
  const searchQuery = (searchParams.get('q') || searchParams.get('search') || '').trim();

  const selectedBrands = useMemo(() => {
    const raw = searchParams.get('brand') || searchParams.get('brands') || '';
    if (!raw) return [];
    return raw
      .split(',')
      .map((b) => normalizeBrandId(b.trim()))
      .filter(Boolean)
      .slice(0, 1);
  }, [searchParams]);

  // Enquiry form state
  const [enquiryForm, setEnquiryForm] = useState<EnquiryFormState>({
    name: '',
    email: '',
    phone: '',
    company: '',
    subcategory: selectedSubcategory,
    brand: selectedBrands[0] || '',
    requirementType: transactionFilter === 'buy' ? 'Buy' : 'Rent',
    quantity: '1',
    message: '',
  });
  const [enquiryErrors, setEnquiryErrors] = useState<EnquiryFormErrors>({});
  const [referenceCode, setReferenceCode] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [website, setWebsite] = useState('');

  // Keep enquiry form pre-filled selections in sync with URL params
  useEffect(() => {
    setEnquiryForm((prev) => ({
      ...prev,
      subcategory: selectedSubcategory,
      brand: selectedBrands[0] || '',
      requirementType:
        transactionFilter === 'buy'
          ? 'Buy'
          : transactionFilter === 'rent'
            ? 'Rent'
            : prev.requirementType,
    }));
  }, [selectedSubcategory, selectedBrands, transactionFilter]);

  // Reset enquiry submission status when switching category
  useEffect(() => {
    setReferenceCode('');
    setSubmitError('');
    setEnquiryErrors({});
  }, [selectedCategory]);

  const currentCategoryObj = useMemo(() => {
    if (selectedCategory === 'all') return null;
    return HERO_CATEGORIES.find((c) => c.slug === selectedCategory) || null;
  }, [selectedCategory]);

  const currentCategoryOrder = useMemo(() => {
    if (!currentCategoryObj) return -1;
    return HERO_CATEGORIES.findIndex((c) => c.slug === currentCategoryObj.slug) + 1;
  }, [currentCategoryObj]);

  const availableBrands = useMemo(() => {
    return getBrandsForCategory(selectedCategory);
  }, [selectedCategory]);

  // Filtered categories & matching brands when searching via ?q=
  const orderedCategories = useMemo(() => {
    const indexed = HERO_CATEGORIES.map((cat, index) => ({
      cat,
      order: index + 1,
    }));
    if (!searchQuery) return indexed;

    const q = searchQuery.toLowerCase();
    return indexed.filter(({ cat }) => {
      const catMatch =
        cat.name.toLowerCase().includes(q) ||
        (cat.shortName && cat.shortName.toLowerCase().includes(q)) ||
        (cat.descriptor && cat.descriptor.toLowerCase().includes(q)) ||
        cat.description.toLowerCase().includes(q) ||
        (cat.subcategories && cat.subcategories.some((s) => s.toLowerCase().includes(q)));
      if (catMatch) return true;

      const brands = getBrandsForCategory(cat.slug);
      return brands.some(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          (b.productTypes && b.productTypes.some((pt) => pt.toLowerCase().includes(q))),
      );
    });
  }, [searchQuery]);

  const matchingBrands = useMemo(() => {
    if (!searchQuery) return [];
    const q = searchQuery.toLowerCase();
    return ALL_COMPANIES.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        (b.productTypes && b.productTypes.some((pt) => pt.toLowerCase().includes(q))),
    );
  }, [searchQuery]);

  const handleClearSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('q');
    params.delete('search');
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  const handleCategorySelect = (slug: string, initialSubcat = 'all') => {
    const validBrands =
      slug === 'all'
        ? getAllBrands().map((b) => b.id)
        : getBrandsForCategory(slug).map((b) => b.id);
    const prunedBrands = selectedBrands.filter((b) => validBrands.includes(b));

    const params = new URLSearchParams(searchParams.toString());
    if (slug === 'all') {
      params.delete('category');
      params.delete('cat');
    } else {
      params.set('category', slug);
      params.delete('cat');
    }

    if (initialSubcat !== 'all' && slug !== 'all') {
      params.set('subcategory', initialSubcat);
    } else {
      params.delete('subcategory');
    }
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
    router.push(newUrl, { scroll: true });
  };

  const handleSubcategorySelect = (subcat: string) => {
    setEnquiryForm((prev) => ({ ...prev, subcategory: subcat }));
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

  const handleTransactionChange = (tx: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tx === 'all') {
      params.delete('transaction');
    } else {
      params.set('transaction', tx);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  const handleSystemTypeChange = (type: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (type === 'all') {
      params.delete('systemType');
    } else {
      params.set('systemType', type);
    }
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  const handleBrandToggle = (brandId: string) => {
    const isAlreadySelected = selectedBrands[0] === brandId;

    const params = new URLSearchParams(searchParams.toString());
    if (isAlreadySelected) {
      params.delete('brand');
      params.delete('brands');
    } else {
      params.set('brand', brandId);
      params.delete('brands');
    }

    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  const handleClearBrands = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('brand');
    params.delete('brands');
    const newUrl = params.toString() ? `/categories?${params.toString()}` : '/categories';
    router.push(newUrl, { scroll: false });
  };

  const singleBrandInfo = useMemo(() => {
    if (selectedBrands.length === 1) {
      return getBrandById(selectedBrands[0]);
    }
    return null;
  }, [selectedBrands]);

  const handleEnquiryChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setEnquiryForm((prev) => ({ ...prev, [name]: value }));
    if (enquiryErrors[name as keyof EnquiryFormErrors]) {
      setEnquiryErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCategoryObj || isSubmitting) return;
    const errs: EnquiryFormErrors = {};

    if (!enquiryForm.name.trim()) {
      errs.name = 'Full name is required.';
    }
    if (!enquiryForm.email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiryForm.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!enquiryForm.phone.trim()) {
      errs.phone = 'Phone number is required.';
    }
    if (!enquiryForm.message.trim()) {
      errs.message = 'Please describe the products or specifications you want to enquire about.';
    }

    setEnquiryErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    setSubmitError('');
    try {
      const result = await submitEnquiry({
        source: 'CATEGORY',
        name: enquiryForm.name.trim(),
        email: enquiryForm.email.trim(),
        phone: enquiryForm.phone.trim(),
        company: enquiryForm.company.trim() || undefined,
        subject: currentCategoryObj.name,
        message: enquiryForm.message.trim(),
        details: {
          Subcategory: enquiryForm.subcategory === 'all' ? '' : enquiryForm.subcategory,
          Brand: getBrandById(enquiryForm.brand)?.name || enquiryForm.brand,
          Requirement: enquiryForm.requirementType,
          Quantity: enquiryForm.quantity,
        },
        website: website || undefined,
      });
      setReferenceCode(result.referenceCode);
    } catch (err) {
      setSubmitError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetEnquiry = () => {
    setReferenceCode('');
    setSubmitError('');
    setEnquiryErrors({});
    setEnquiryForm((prev) => ({
      ...prev,
      name: '',
      email: '',
      phone: '',
      company: '',
      quantity: '1',
      message: '',
    }));
  };

  return (
    <div className="page-container catalog-page-container" style={{ paddingBottom: '4rem' }}>
      {/* ── BREADCRUMB ─────────────────────────────────────────────────── */}
      <Breadcrumb
        items={[
          { label: 'Categories', href: '/categories' },
          ...(currentCategoryObj ? [{ label: currentCategoryObj.name }] : []),
          ...(currentCategoryObj && selectedSubcategory !== 'all'
            ? [{ label: selectedSubcategory }]
            : []),
        ]}
      />

      {/* ── VIEW 1: ALL CATEGORIES (ONLY CARDS IN LISTING ORDER) ───────── */}
      {!currentCategoryObj ? (
        <section aria-label="Categories Listing">
          <div
            className="section-header"
            style={{
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <h1 className="section-title" style={{ marginBottom: 0 }}>
              {searchQuery ? `Search results for "${searchQuery}"` : 'Categories'}
            </h1>
            {searchQuery && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleClearSearch}
              >
                Clear search ✕
              </button>
            )}
          </div>

          {orderedCategories.length > 0 ? (
            <div className="categories-cards-grid">
              {orderedCategories.map(({ cat, order }) => {
                const orderLabel = String(order).padStart(2, '0');
                return (
                  <Link
                    key={cat.id}
                    href={`/categories?category=${cat.slug}`}
                    className="category-showcase-card"
                    style={{ textDecoration: 'none', color: 'inherit' }}
                  >
                    {cat.image && (
                      <div className="category-card-media" style={{ width: '100%' }}>
                        <Image
                          src={cat.image}
                          alt=""
                          className="category-card-img"
                          width={512}
                          height={384}
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                        />
                        <div className="category-card-badge-wrap">
                          <span className="category-pill-count">#{orderLabel}</span>
                        </div>
                      </div>
                    )}

                    <div className="category-card-body" style={{ padding: '1.15rem 1.25rem' }}>
                      <div className="category-card-header" style={{ marginBottom: 0, alignItems: 'center' }}>
                        <span className="category-card-icon" aria-hidden="true">
                          {cat.icon}
                        </span>
                        <h2 className="category-card-title" style={{ marginBottom: 0 }}>
                          {cat.name}
                        </h2>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="companies-empty-state">
              <h2 className="companies-empty-title">No matching categories</h2>
              <p className="companies-empty-desc">
                No categories matched &ldquo;{searchQuery}&rdquo;. Clear the search or submit a custom enquiry.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleClearSearch}
                >
                  View All Categories
                </button>
                <Link href="/contact" className="btn btn-primary btn-sm">
                  Request Custom Equipment →
                </Link>
              </div>
            </div>
          )}

          {searchQuery && matchingBrands.length > 0 && (
            <div className="category-mfr-ribbon" style={{ marginTop: '2rem', marginBottom: 0 }}>
              <div className="category-mfr-header">
                <span className="category-mfr-title">
                  Matching Manufacturers ({matchingBrands.length})
                </span>
                <Link
                  href={`/companies?q=${encodeURIComponent(searchQuery)}`}
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--brand-blue-cobalt)',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                >
                  View in Directory →
                </Link>
              </div>
              <div className="category-mfr-chips">
                {matchingBrands.map((brand) => {
                  const firstCat = brand.equipmentCategories[0] || '';
                  return (
                    <Link
                      key={brand.id}
                      href={
                        firstCat
                          ? `/categories?category=${encodeURIComponent(firstCat)}&brand=${encodeURIComponent(brand.id)}`
                          : `/companies?q=${encodeURIComponent(brand.name)}`
                      }
                      className="category-mfr-chip"
                    >
                      <span>{brand.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      ) : (
        /* ── VIEW 2: OPENED CATEGORY (INFO + PRODUCT ENQUIRY FORM) ─────── */
        <section aria-label={`${currentCategoryObj.name} Details and Enquiry`}>
          <div style={{ marginBottom: '1.25rem' }}>
            <Link
              href="/categories"
              className="btn btn-outline btn-sm"
              onClick={(e) => {
                e.preventDefault();
                handleCategorySelect('all');
              }}
            >
              ← Back to All Categories
            </Link>
          </div>

          <div className="contact-layout-grid" style={{ maxWidth: '100%', alignItems: 'start' }}>
            {/* ── LEFT COLUMN: CATEGORY INFO ──────────────────────────── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                }}
              >
                {currentCategoryObj.image && (
                  <div
                    style={{
                      background: '#080f1d',
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <div
                      className="category-card-media"
                    >
                      <Image
                        src={currentCategoryObj.image}
                        alt={currentCategoryObj.name}
                        className="category-card-img"
                        width={640}
                        height={480}
                        sizes="(max-width: 1024px) 100vw, 640px"
                        priority
                      />
                      <div className="category-card-badge-wrap">
                        {currentCategoryObj.badge ? (
                          <span className="category-pill-badge">{currentCategoryObj.badge}</span>
                        ) : (
                          <span />
                        )}
                        <span className="category-pill-count">
                          #{String(currentCategoryOrder).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="cat-detail-card-body">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '2rem', lineHeight: 1 }} aria-hidden="true">
                      {currentCategoryObj.icon}
                    </span>
                    <div>
                      <h1 className="section-title" style={{ marginBottom: '0.15rem', fontSize: '1.65rem' }}>
                        {currentCategoryObj.name}
                      </h1>
                      {currentCategoryObj.descriptor && (
                        <div className="category-card-descriptor">
                          {currentCategoryObj.descriptor}
                        </div>
                      )}
                    </div>
                  </div>

                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                    {currentCategoryObj.description}
                  </p>

                  {/* Subcategories */}
                  {currentCategoryObj.subcategories &&
                    currentCategoryObj.subcategories.length > 0 && (
                      <div style={{ paddingTop: '1.25rem', borderTop: '1px solid var(--border-subtle)' }}>
                        <span className="category-preview-label" style={{ marginBottom: '0.75rem' }}>
                          Available Product Subcategories ({currentCategoryObj.subcategories.length})
                        </span>
                        <div className="subcategory-quick-chips-bar" style={{ marginBottom: 0 }}>
                          <button
                            type="button"
                            className={`cat-subchip-btn ${selectedSubcategory === 'all' ? 'active' : ''}`}
                            onClick={() => handleSubcategorySelect('all')}
                          >
                            All Subcategories
                          </button>
                          {currentCategoryObj.subcategories.map((subcat, idx) => (
                            <button
                              key={subcat}
                              type="button"
                              className={`cat-subchip-btn ${selectedSubcategory === subcat ? 'active' : ''}`}
                              onClick={() => handleSubcategorySelect(subcat)}
                            >
                              {idx + 1}. {subcat}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Category Mode Toggles */}
                  {selectedCategory === 'solar-solutions' && (
                    <div className="category-mode-toggle-group" style={{ marginTop: '1.25rem', marginBottom: 0 }}>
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

                  {(selectedCategory === 'epabx-intercom-systems' ||
                    selectedCategory === 'epabx-exchange-intercom') && (
                    <div className="category-mode-toggle-group" style={{ marginTop: '1.25rem', marginBottom: 0 }}>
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
                </div>
              </div>

              {/* Manufacturers in Category */}
              {availableBrands.length > 0 && (
                <div className="category-mfr-ribbon" style={{ marginBottom: 0 }}>
                  <div className="category-mfr-header">
                    <span className="category-mfr-title">
                      <span>🏭</span>
                      <span>
                        Manufacturers in {currentCategoryObj.name} ({availableBrands.length})
                      </span>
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
                      <span>Explore Directory</span>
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
                          aria-pressed={isSelected}
                          title={`Select ${brand.name}`}
                        >
                          <span>{brand.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Selected Brand Info Card */}
              {singleBrandInfo && (
                <div
                  style={{
                    background: 'linear-gradient(135deg, rgba(10, 77, 151, 0.05) 0%, rgba(2, 132, 199, 0.08) 100%)',
                    border: '1px solid #bfdbfe',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.15rem 1.35rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div style={{ flex: '1 1 260px' }}>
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
                    </div>

                    {singleBrandInfo.description && (
                      <p style={{ margin: '0 0 0.6rem 0', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                        {singleBrandInfo.description}
                      </p>
                    )}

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

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                    {singleBrandInfo.officialWebsiteUrl && (
                      <a
                        href={singleBrandInfo.officialWebsiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem', background: '#ffffff' }}
                      >
                        Website ↗
                      </a>
                    )}
                    {singleBrandInfo.productCategoryUrl && (
                      <a
                        href={singleBrandInfo.productCategoryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary btn-sm"
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
                      >
                        View Products ↗
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleClearBrands}
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: '0.8rem', padding: '0.4rem 0.6rem', color: 'var(--text-muted)', borderColor: 'transparent' }}
                      aria-label="Clear brand selection"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── RIGHT COLUMN: PRODUCT ENQUIRY FORM ──────────────────── */}
            <div className="cat-enquiry-card">
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-title)', marginBottom: '0.4rem' }}>
                Product Enquiry Form
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
                Enquire about products in <strong>{currentCategoryObj.name}</strong>. Fields marked with * are required.
              </p>

              {referenceCode ? (
                <EnquirySuccess
                  referenceCode={referenceCode}
                  title="Enquiry received"
                  message={`Thank you! Our team will contact you about ${currentCategoryObj.name} shortly.`}
                  actionLabel="Submit another enquiry"
                  onAction={handleResetEnquiry}
                />
              ) : (
                <form onSubmit={handleEnquirySubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <label htmlFor="enquiry-name" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                      Full Name <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      id="enquiry-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={100}
                      className="form-input"
                      value={enquiryForm.name}
                      onChange={handleEnquiryChange}
                      aria-invalid={!!enquiryErrors.name}
                    />
                    {enquiryErrors.name && (
                      <p style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.3rem' }}>
                        {enquiryErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="cat-form-row">
                    <div>
                      <label htmlFor="enquiry-email" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                        Email Address <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        id="enquiry-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        className="form-input"
                        value={enquiryForm.email}
                        onChange={handleEnquiryChange}
                        aria-invalid={!!enquiryErrors.email}
                      />
                      {enquiryErrors.email && (
                        <p style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.3rem' }}>
                          {enquiryErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="enquiry-phone" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                        Phone Number <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        id="enquiry-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        maxLength={30}
                        className="form-input"
                        value={enquiryForm.phone}
                        onChange={handleEnquiryChange}
                        aria-invalid={!!enquiryErrors.phone}
                      />
                      {enquiryErrors.phone && (
                        <p style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.3rem' }}>
                          {enquiryErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-company" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                      Company / Organization <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                    </label>
                    <input
                      id="enquiry-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      maxLength={150}
                      className="form-input"
                      placeholder="e.g. Horizon Infra Pvt Ltd"
                      value={enquiryForm.company}
                      onChange={handleEnquiryChange}
                    />
                  </div>

                  {currentCategoryObj.subcategories && currentCategoryObj.subcategories.length > 0 && (
                    <div>
                      <label htmlFor="enquiry-subcategory" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                        Subcategory / Product Type
                      </label>
                      <select
                        id="enquiry-subcategory"
                        name="subcategory"
                        className="form-input"
                        value={enquiryForm.subcategory}
                        onChange={(e) => {
                          handleEnquiryChange(e);
                          handleSubcategorySelect(e.target.value);
                        }}
                      >
                        <option value="all">All {currentCategoryObj.shortName || currentCategoryObj.name}</option>
                        {currentCategoryObj.subcategories.map((subcat) => (
                          <option key={subcat} value={subcat}>
                            {subcat}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {availableBrands.length > 0 && (
                    <div>
                      <label htmlFor="enquiry-brand" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                        Preferred Brand <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(Optional)</span>
                      </label>
                      <select
                        id="enquiry-brand"
                        name="brand"
                        className="form-input"
                        value={enquiryForm.brand}
                        onChange={handleEnquiryChange}
                      >
                        <option value="">Any Brand / Manufacturer</option>
                        {availableBrands.map((brand) => (
                          <option key={brand.id} value={brand.id}>
                            {brand.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="cat-form-row">
                    <div>
                      <label htmlFor="enquiry-type" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                        Requirement Type
                      </label>
                      <select
                        id="enquiry-type"
                        name="requirementType"
                        className="form-input"
                        value={enquiryForm.requirementType}
                        onChange={handleEnquiryChange}
                      >
                        <option value="Rent">Rent</option>
                        {currentCategoryObj.supportsBuy && <option value="Buy">Buy</option>}
                        {currentCategoryObj.supportsBuy && <option value="Rent or Buy">Rent or Buy</option>}
                        <option value="Custom Quote">Custom Quote</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="enquiry-quantity" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                        Quantity
                      </label>
                      <input
                        id="enquiry-quantity"
                        name="quantity"
                        type="number"
                        min={1}
                        className="form-input"
                        value={enquiryForm.quantity}
                        onChange={handleEnquiryChange}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="enquiry-message" className="filter-label" style={{ marginBottom: '0.4rem' }}>
                      Product Requirements &amp; Details <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <textarea
                      id="enquiry-message"
                      name="message"
                      rows={4}
                      maxLength={4000}
                      className="form-input"
                      placeholder={`Describe the ${currentCategoryObj.shortName || currentCategoryObj.name} products, specs, duration, or delivery location...`}
                      value={enquiryForm.message}
                      onChange={handleEnquiryChange}
                      aria-invalid={!!enquiryErrors.message}
                    />
                    {enquiryErrors.message && (
                      <p style={{ color: '#dc2626', fontSize: '0.78rem', marginTop: '0.3rem' }}>
                        {enquiryErrors.message}
                      </p>
                    )}
                  </div>

                  <HoneypotField value={website} onChange={setWebsite} />
                  <FormError message={submitError} />

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ marginTop: '0.25rem' }}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Sending…' : 'Submit Product Enquiry →'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container" style={{ padding: '3rem 1rem' }}>
          <p>Loading categories...</p>
        </div>
      }
    >
      <CategoriesFilterContent />
    </Suspense>
  );
}
