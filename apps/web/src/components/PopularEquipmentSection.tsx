'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ProductCard } from './ProductCard';
import { FEATURED_PRODUCTS, type ProductItem } from '../lib/mock-data';

export interface CategoryPopularConfig {
  categorySlug: string;
  categoryName: string;
  categoryIcon: string;
  shortName: string;
  productIds: string[];
}

export const POPULAR_CATEGORY_CONFIGS: CategoryPopularConfig[] = [
  {
    categorySlug: 'cctv-surveillance',
    categoryName: 'CCTV Cameras & Surveillance',
    categoryIcon: '📹',
    shortName: 'CCTV',
    productIds: ['p-cctv', 'p-2'],
  },
  {
    categorySlug: 'networking-equipment',
    categoryName: 'Networking Equipment',
    categoryIcon: '🌐',
    shortName: 'Networking',
    productIds: ['p-net'],
  },
  {
    categorySlug: 'routers-switches',
    categoryName: 'Routers & Switches',
    categoryIcon: '📡',
    shortName: 'Routers',
    productIds: ['p-router'],
  },
  {
    categorySlug: 'storage-devices',
    categoryName: 'Storage Devices',
    categoryIcon: '💾',
    shortName: 'Storage',
    productIds: ['p-storage'],
  },
  {
    categorySlug: 'cables-connectors',
    categoryName: 'Cables & Connectors',
    categoryIcon: '🔌',
    shortName: 'Cables',
    productIds: ['p-cables'],
  },
  {
    categorySlug: 'power-supplies',
    categoryName: 'Power Supplies & UPS',
    categoryIcon: '⚡',
    shortName: 'Power & UPS',
    productIds: ['p-power'],
  },
  {
    categorySlug: 'computer-accessories',
    categoryName: 'Computer Accessories',
    categoryIcon: '🖥️',
    shortName: 'Accessories',
    productIds: ['p-acc'],
  },
  {
    categorySlug: 'batteries',
    categoryName: 'Batteries & Power Storage',
    categoryIcon: '🔋',
    shortName: 'Batteries',
    productIds: ['p-bat-exide-100ah', 'p-bat-luminous-lion-48v'],
  },
  {
    categorySlug: 'solar-solutions',
    categoryName: 'Solar Solutions',
    categoryIcon: '☀️',
    shortName: 'Solar Solutions',
    productIds: ['p-sol-waaree-5kw-complete-system', 'p-sol-tata-540w'],
  },
  {
    categorySlug: 'epabx-intercom-systems',
    categoryName: 'EPABX Exchange & Intercom Systems',
    categoryIcon: '📞',
    shortName: 'EPABX & Intercom',
    productIds: ['p-epabx-matrix-genx', 'p-epabx-panasonic-tes824'],
  },
  {
    categorySlug: 'televisions',
    categoryName: 'Televisions & Commercial Displays',
    categoryIcon: '📺',
    shortName: 'Smart Displays',
    productIds: ['p-tv-samsung-65'],
  },
  {
    categorySlug: 'air-conditioners',
    categoryName: 'Air Conditioners (AC)',
    categoryIcon: '❄️',
    shortName: 'Air Conditioners',
    productIds: ['p-ac-voltas-1-5ton', 'p-ac-bluestar-3-0ton-cassette'],
  },
  {
    categorySlug: 'alkaline-ro-water-purification',
    categoryName: 'Alkaline RO & Water Purification',
    categoryIcon: '💧',
    shortName: 'Alkaline RO',
    productIds: ['p-ro-kent-supreme-alkaline'],
  },
  {
    categorySlug: 'emergency-lights',
    categoryName: 'Emergency Lights & Safety Power',
    categoryIcon: '🔦',
    shortName: 'Emergency Lights',
    productIds: ['p-emg-philips-twin-spot'],
  },
  {
    categorySlug: 'it-server-racks',
    categoryName: 'IT Racks & Server Racks',
    categoryIcon: '🗄️',
    shortName: 'IT Server Racks',
    productIds: ['p-rack-apc-42u-cabinet'],
  },
];

export const PopularEquipmentSection: React.FC = () => {
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>('all');

  // Fast lookup map for products
  const productMap = useMemo(() => {
    const map = new Map<string, ProductItem>();
    FEATURED_PRODUCTS.forEach((p) => map.set(p.id, p));
    return map;
  }, []);

  // Compute products: when 'all', includes the curated lineup; when a category is selected, shows that category's items
  const displayedProducts: ProductItem[] = useMemo(() => {
    if (activeCategorySlug === 'all') {
      const selectedIds: string[] = [];
      POPULAR_CATEGORY_CONFIGS.forEach((cfg) => {
        cfg.productIds.forEach((id) => selectedIds.push(id));
      });

      return selectedIds
        .map((id) => productMap.get(id))
        .filter((p): p is ProductItem => p !== undefined);
    }

    const catConfig = POPULAR_CATEGORY_CONFIGS.find(
      (c) => c.categorySlug === activeCategorySlug,
    );
    if (!catConfig) return [];

    return catConfig.productIds
      .map((id) => productMap.get(id))
      .filter((p): p is ProductItem => p !== undefined);
  }, [activeCategorySlug, productMap]);

  // Current category configuration object if single category active
  const currentCategoryConfig = useMemo(() => {
    if (activeCategorySlug === 'all') return null;
    return POPULAR_CATEGORY_CONFIGS.find((c) => c.categorySlug === activeCategorySlug) || null;
  }, [activeCategorySlug]);

  return (
    <section id="featured-equipment" className="section-block">
      <div className="page-container">
        {/* Section Header */}
        <div
          className="section-header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '1.25rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <span className="section-tag" style={{ marginBottom: '0.4rem', display: 'inline-block' }}>
              Verified Inventory
            </span>
            <h2 className="section-title" style={{ marginBottom: '0.4rem' }}>
              Popular Equipment Rentals
            </h2>
            <p className="section-desc" style={{ maxWidth: '720px', margin: 0 }}>
              Commercial-grade hardware across our equipment catalogue — tested, calibrated, and ready for immediate deployment.
            </p>
          </div>

          <Link
            href="/categories"
            className="btn btn-secondary btn-sm"
            style={{ padding: '0.55rem 1.15rem', fontWeight: 600 }}
          >
            Explore All Categories &rarr;
          </Link>
        </div>

        {/* Category Filter Pills (Horizontal Scrollable) */}
        <div
          className="popular-category-pill-bar"
          role="tablist"
          aria-label="Filter popular equipment by category"
          style={{
            display: 'flex',
            gap: '0.45rem',
            overflowX: 'auto',
            paddingBottom: '0.6rem',
            marginBottom: '1.75rem',
            scrollbarWidth: 'thin',
          }}
        >
          {/* All Categories Pill */}
          <button
            type="button"
            className={`cat-pill-btn ${activeCategorySlug === 'all' ? 'active' : ''}`}
            onClick={() => setActiveCategorySlug('all')}
            role="tab"
            aria-selected={activeCategorySlug === 'all'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.84rem',
              padding: '0.45rem 0.95rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            <span>🌟</span>
            <span>All Categories</span>
          </button>

          {/* Individual Category Filter Pills without number counts */}
          {POPULAR_CATEGORY_CONFIGS.map((cfg) => {
            const isActive = activeCategorySlug === cfg.categorySlug;
            return (
              <button
                key={cfg.categorySlug}
                type="button"
                className={`cat-pill-btn ${isActive ? 'active' : ''}`}
                onClick={() => setActiveCategorySlug(cfg.categorySlug)}
                role="tab"
                aria-selected={isActive}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  fontSize: '0.84rem',
                  padding: '0.45rem 0.95rem',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <span>{cfg.categoryIcon}</span>
                <span>{cfg.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Product Cards Grid */}
        <div className="product-grid" style={{ marginBottom: '2rem' }}>
          {displayedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Bottom Contextual Strip without number counts */}
        <div
          style={{
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            border: '1px solid #e2e8f0',
            borderRadius: 'var(--radius-md)',
            padding: '1.25rem 1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.35rem' }}>📦</span>
            <div>
              <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-title)', fontSize: '0.92rem' }}>
                {activeCategorySlug === 'all'
                  ? 'Commercial Equipment Fleet'
                  : currentCategoryConfig?.categoryName}
              </p>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {activeCategorySlug === 'all'
                  ? 'Every category is represented with tested, enterprise-grade hardware.'
                  : 'Certified hardware ready for immediate deployment and technical support.'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            {activeCategorySlug !== 'all' && (
              <Link
                href={`/categories?category=${activeCategorySlug}`}
                className="btn btn-outline btn-sm"
                style={{ background: '#ffffff', fontWeight: 600 }}
              >
                Browse {currentCategoryConfig?.shortName} Catalogue &rarr;
              </Link>
            )}
            <Link
              href="/categories"
              className="btn btn-primary btn-sm"
              style={{ fontWeight: 600 }}
            >
              Explore Full Catalogue &rarr;
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
