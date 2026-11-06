'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { HERO_CATEGORIES } from '../lib/mock-data';
import type { BrandItem } from '../lib/brand-data';

export interface FilterPanelProps {
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
  selectedSubcategory?: string;
  onSubcategoryChange?: (subcategory: string) => void;
  availableSubcategories?: string[];
  selectedBrands?: string[];
  onBrandToggle?: (brandId: string) => void;
  onClearBrands?: () => void;
  availableBrands?: BrandItem[];
  brandCounts?: Record<string, number>;
  selectedStatus?: string;
  onStatusChange?: (status: string) => void;
  minPrice?: number;
  maxPrice?: number;
  onPriceChange?: (min: number, max: number) => void;
  sortBy?: string;
  onSortChange?: (sort: string) => void;
  onReset?: () => void;

  // Category-specific filters
  transactionFilter?: string; // 'all' | 'rent' | 'buy'
  onTransactionChange?: (val: string) => void;

  systemTypeFilter?: string; // 'all' | 'ip' | 'analog'
  onSystemTypeChange?: (val: string) => void;

  acTypeFilter?: string; // 'all' | 'split' | 'window' | 'inverter' | 'commercial'
  onAcTypeChange?: (val: string) => void;
  acTonnageFilter?: string; // 'all' | '1.0' | '1.5' | '2.0' | '3.0'
  onAcTonnageChange?: (val: string) => void;

  purificationFilter?: string; // 'all' | 'alkaline' | 'standard_ro'
  onPurificationChange?: (val: string) => void;

  rackHeightFilter?: string; // 'all' | 'floor' | 'wall' | 'accessories'
  onRackHeightChange?: (val: string) => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  selectedCategory = 'all',
  onCategoryChange,
  selectedSubcategory = 'all',
  onSubcategoryChange,
  availableSubcategories = [],
  selectedBrands = [],
  onBrandToggle,
  onClearBrands,
  availableBrands = [],
  brandCounts = {},
  selectedStatus = 'all',
  onStatusChange,
  minPrice = 0,
  maxPrice = 25000,
  onPriceChange,
  sortBy = 'popular',
  onSortChange,
  onReset,

  transactionFilter = 'all',
  onTransactionChange,
  systemTypeFilter = 'all',
  onSystemTypeChange,
  acTypeFilter = 'all',
  onAcTypeChange,
  acTonnageFilter = 'all',
  onAcTonnageChange,
  purificationFilter = 'all',
  onPurificationChange,
  rackHeightFilter = 'all',
  onRackHeightChange,
}) => {
  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);
  const [brandSearch, setBrandSearch] = useState('');

  useEffect(() => {
    setLocalMin(minPrice);
    setLocalMax(maxPrice);
  }, [minPrice, maxPrice]);

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value) || 0;
    setLocalMin(val);
    if (onPriceChange) onPriceChange(val, localMax);
  };

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value) || 25000;
    setLocalMax(val);
    if (onPriceChange) onPriceChange(localMin, val);
  };

  const filteredBrands = useMemo(() => {
    if (!availableBrands || availableBrands.length === 0) return [];
    if (!brandSearch.trim()) return availableBrands;
    const q = brandSearch.toLowerCase();
    return availableBrands.filter((b) => b.name.toLowerCase().includes(q));
  }, [availableBrands, brandSearch]);

  return (
    <aside className="filter-panel" aria-label="Equipment Filters">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
        }}
      >
        <h4 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-title)', margin: 0 }}>
          Filter Equipment
        </h4>
        {onReset && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={onReset}
            style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
          >
            Reset All
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="filter-group">
        <label htmlFor="filter-category" className="filter-label">
          Category
        </label>
        <select
          id="filter-category"
          className="filter-select"
          value={selectedCategory}
          onChange={(e) => onCategoryChange && onCategoryChange(e.target.value)}
        >
          <option value="all">All Categories ({HERO_CATEGORIES.length})</option>
          {HERO_CATEGORIES.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Subcategory Filter (If category has defined subcategories) */}
      {availableSubcategories && availableSubcategories.length > 0 && (
        <div className="filter-group">
          <label htmlFor="filter-subcategory" className="filter-label">
            Subcategory
          </label>
          <select
            id="filter-subcategory"
            className="filter-select"
            value={selectedSubcategory}
            onChange={(e) => onSubcategoryChange && onSubcategoryChange(e.target.value)}
          >
            <option value="all">All Subcategories</option>
            {availableSubcategories.map((subcat) => (
              <option key={subcat} value={subcat}>
                {subcat}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ── Category-Specific Filter: Solar Rent vs Buy ── */}
      {selectedCategory === 'solar-solutions' && (
        <div className="filter-group">
          <label htmlFor="filter-transaction" className="filter-label">
            Solar Acquisition (Rent vs Buy)
          </label>
          <select
            id="filter-transaction"
            className="filter-select"
            value={transactionFilter}
            onChange={(e) => onTransactionChange && onTransactionChange(e.target.value)}
          >
            <option value="all">All Options (Rent &amp; Buy)</option>
            <option value="rent">Rental Plan Only</option>
            <option value="buy">Purchase / Turnkey Only</option>
          </select>
        </div>
      )}

      {/* ── Category-Specific Filter: EPABX IP vs Analog ── */}
      {selectedCategory === 'epabx-intercom-systems' && (
        <div className="filter-group">
          <label htmlFor="filter-system-type" className="filter-label">
            System Architecture (IP vs Analog)
          </label>
          <select
            id="filter-system-type"
            className="filter-select"
            value={systemTypeFilter}
            onChange={(e) => onSystemTypeChange && onSystemTypeChange(e.target.value)}
          >
            <option value="all">All Architectures (IP &amp; Analog)</option>
            <option value="ip">IP-Based Systems (VoIP / SIP)</option>
            <option value="analog">Analog Systems (PSTN / 2-Wire)</option>
          </select>
        </div>
      )}

      {/* ── Category-Specific Filter: Air Conditioners (AC) ── */}
      {selectedCategory === 'air-conditioners' && (
        <>
          <div className="filter-group">
            <label htmlFor="filter-ac-type" className="filter-label">
              AC Form Factor
            </label>
            <select
              id="filter-ac-type"
              className="filter-select"
              value={acTypeFilter}
              onChange={(e) => onAcTypeChange && onAcTypeChange(e.target.value)}
            >
              <option value="all">All AC Types</option>
              <option value="split">Split AC</option>
              <option value="inverter">Inverter AC</option>
              <option value="window">Window AC</option>
              <option value="commercial">Commercial Cassette AC</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filter-ac-tonnage" className="filter-label">
              Cooling Capacity (Tonnage)
            </label>
            <select
              id="filter-ac-tonnage"
              className="filter-select"
              value={acTonnageFilter}
              onChange={(e) => onAcTonnageChange && onAcTonnageChange(e.target.value)}
            >
              <option value="all">All Capacities</option>
              <option value="1.0">1.0 Ton</option>
              <option value="1.5">1.5 Ton</option>
              <option value="2.0">2.0 Ton</option>
              <option value="3.0">3.0+ Ton Commercial</option>
            </select>
          </div>
        </>
      )}

      {/* ── Category-Specific Filter: Alkaline RO vs Standard RO ── */}
      {selectedCategory === 'alkaline-ro-water-purification' && (
        <div className="filter-group">
          <label htmlFor="filter-purification" className="filter-label">
            Purification Technology
          </label>
          <select
            id="filter-purification"
            className="filter-select"
            value={purificationFilter}
            onChange={(e) => onPurificationChange && onPurificationChange(e.target.value)}
          >
            <option value="all">All Water Systems</option>
            <option value="alkaline">Alkaline RO (pH 8.0 - 9.5 Mineral Boost)</option>
            <option value="standard_ro">Standard Commercial RO</option>
          </select>
        </div>
      )}

      {/* ── Category-Specific Filter: IT Racks Height & Form Factor ── */}
      {selectedCategory === 'it-server-racks' && (
        <div className="filter-group">
          <label htmlFor="filter-rack-height" className="filter-label">
            Rack Mounting &amp; Form Factor
          </label>
          <select
            id="filter-rack-height"
            className="filter-select"
            value={rackHeightFilter}
            onChange={(e) => onRackHeightChange && onRackHeightChange(e.target.value)}
          >
            <option value="all">All Racks &amp; Accessories</option>
            <option value="floor">Floor-Standing Server Racks (24U - 42U)</option>
            <option value="wall">Wall-Mount Comms Cabinets (6U - 15U)</option>
            <option value="accessories">PDUs, Shelves &amp; Cooling Accessories</option>
          </select>
        </div>
      )}

      {/* Brand / Manufacturer Filter */}
      {availableBrands && availableBrands.length > 0 && (
        <div className="filter-group">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.65rem',
            }}
          >
            <span className="filter-label" style={{ marginBottom: 0 }}>
              Brand / Manufacturer
            </span>
            {selectedBrands.length > 0 && onClearBrands && (
              <button
                type="button"
                onClick={onClearBrands}
                className="btn-filter-clear-inline"
                title="Clear selected brand filters"
                aria-label="Clear brand filter"
              >
                Clear ({selectedBrands.length})
              </button>
            )}
          </div>

          {availableBrands.length > 5 && (
            <div style={{ marginBottom: '0.65rem' }}>
              <input
                type="text"
                placeholder="Search brands..."
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                className="filter-brand-search-input"
                aria-label="Search within brand list"
              />
            </div>
          )}

          <div className="filter-brand-list">
            {filteredBrands.map((brand) => {
              const count = brandCounts[brand.id] ?? 0;
              const isChecked = selectedBrands.includes(brand.id);
              const isDisabled = count === 0 && !isChecked;

              return (
                <label
                  key={brand.id}
                  className={`filter-brand-item ${isDisabled ? 'disabled' : ''} ${
                    isChecked ? 'selected' : ''
                  }`}
                  title={
                    isDisabled
                      ? `No ${brand.name} equipment currently available in this category`
                      : `${count} equipment item(s) available`
                  }
                >
                  <div className="filter-brand-item-left">
                    <input
                      type="checkbox"
                      className="filter-brand-checkbox"
                      checked={isChecked}
                      onChange={() => onBrandToggle && onBrandToggle(brand.id)}
                      disabled={isDisabled}
                      aria-label={`Filter by ${brand.name}`}
                    />
                    <span className="filter-brand-name">{brand.name}</span>
                  </div>
                  <span className={`filter-brand-count ${count === 0 ? 'zero-count' : ''}`}>
                    ({count})
                  </span>
                </label>
              );
            })}
            {filteredBrands.length === 0 && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.5rem 0' }}>
                No matching brands found
              </p>
            )}
          </div>
        </div>
      )}

      {/* Availability Status Filter */}
      <div className="filter-group">
        <label htmlFor="filter-availability" className="filter-label">
          Equipment Availability
        </label>
        <select
          id="filter-availability"
          className="filter-select"
          value={selectedStatus}
          onChange={(e) => onStatusChange && onStatusChange(e.target.value)}
        >
          <option value="all">All Verified Equipment</option>
          <option value="available">Available Now</option>
          <option value="booked">Currently Booked / Waitlist</option>
        </select>
      </div>

      {/* Daily Price Range Filter */}
      <div className="filter-group">
        <span className="filter-label">Daily Rental Rate (₹)</span>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <input
            type="number"
            placeholder="Min (₹)"
            className="form-input"
            value={localMin || ''}
            onChange={handleMinChange}
            min={0}
            step={100}
            style={{ fontSize: '0.85rem' }}
          />
          <span style={{ color: 'var(--text-dim)' }}>—</span>
          <input
            type="number"
            placeholder="Max (₹)"
            className="form-input"
            value={localMax || ''}
            onChange={handleMaxChange}
            min={0}
            step={500}
            style={{ fontSize: '0.85rem' }}
          />
        </div>
      </div>

      {/* Rental Tenure Filter */}
      <div className="filter-group">
        <span className="filter-label">Rental Duration</span>
        <div className="filter-checkbox-list">
          <label className="filter-checkbox-item">
            <input type="checkbox" defaultChecked />
            <span>Daily (1 - 6 Days)</span>
          </label>
          <label className="filter-checkbox-item">
            <input type="checkbox" defaultChecked />
            <span>Weekly (1 - 3 Weeks)</span>
          </label>
          <label className="filter-checkbox-item">
            <input type="checkbox" />
            <span>Monthly (30+ Days)</span>
          </label>
        </div>
      </div>

      {/* Sort Direction */}
      <div className="filter-group">
        <label htmlFor="filter-sort" className="filter-label">
          Sort By
        </label>
        <select
          id="filter-sort"
          className="filter-select"
          value={sortBy}
          onChange={(e) => onSortChange && onSortChange(e.target.value)}
        >
          <option value="popular">Most Popular</option>
          <option value="price_asc">Rental Rate: Low to High</option>
          <option value="price_desc">Rental Rate: High to Low</option>
          <option value="rating">Highest Customer Rating</option>
        </select>
      </div>

      {onReset && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onReset}
          style={{ width: '100%', marginTop: '1rem', fontSize: '0.85rem' }}
        >
          Clear All Filters
        </button>
      )}
    </aside>
  );
};
