'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { HERO_CATEGORIES } from '../lib/mock-data';
import { ALL_COMPANIES, getCategoryDisplayName } from '../lib/brand-data';
import { useAuth } from '../context/auth-context';
import { UserAvatar } from './UserAvatar';

interface SearchSuggestion {
  id: string;
  label: string;
  subtitle: string;
  kind: 'Category' | 'Subcategory' | 'Brand';
  href: string;
  image?: string;
  initials?: string;
}

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, logout, getRoleLandingUrl } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeResultIndex, setActiveResultIndex] = useState(-1);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const prevPathnameRef = useRef(pathname);

  // Clear search bar when navigating to the home page
  useEffect(() => {
    if (pathname === '/' && prevPathnameRef.current !== '/') {
      setSearchTerm('');
      setIsSearchOpen(false);
      setActiveResultIndex(-1);
      setShowMobileSearch(false);
    }
    prevPathnameRef.current = pathname;
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleHomeClick = () => {
    setSearchTerm('');
    setIsSearchOpen(false);
    setActiveResultIndex(-1);
    setShowMobileSearch(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      // Separate enter/exit points so small scroll jitter near one value can't toggle it
      const y = window.scrollY;
      setIsScrolled((wasScrolled) => (wasScrolled ? y > 8 : y > 32));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsSearchOpen(false);
        setActiveResultIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu / search on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setIsSearchOpen(false);
        setActiveResultIndex(-1);
        setShowMobileSearch(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Live suggestions across categories, subcategories, and manufacturers
  const liveResults = useMemo<SearchSuggestion[]>(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return [];

    const suggestions: SearchSuggestion[] = [];

    for (const cat of HERO_CATEGORIES) {
      const catMatches =
        cat.name.toLowerCase().includes(query) ||
        (cat.shortName && cat.shortName.toLowerCase().includes(query)) ||
        (cat.descriptor && cat.descriptor.toLowerCase().includes(query)) ||
        cat.description.toLowerCase().includes(query);

      if (catMatches) {
        suggestions.push({
          id: `cat-${cat.id}`,
          label: cat.name,
          subtitle: cat.descriptor || 'Equipment Category',
          kind: 'Category',
          href: `/categories?category=${cat.slug}`,
          image: cat.image,
        });
      }

      if (cat.subcategories) {
        for (const sub of cat.subcategories) {
          if (sub.toLowerCase().includes(query)) {
            suggestions.push({
              id: `sub-${cat.id}-${sub}`,
              label: sub,
              subtitle: cat.shortName || cat.name,
              kind: 'Subcategory',
              href: `/categories?category=${cat.slug}&subcategory=${encodeURIComponent(sub)}`,
              image: cat.image,
            });
          }
        }
      }
    }

    for (const company of ALL_COMPANIES) {
      const brandMatches =
        company.name.toLowerCase().includes(query) ||
        (company.productTypes && company.productTypes.some((pt) => pt.toLowerCase().includes(query))) ||
        company.description.toLowerCase().includes(query);

      if (brandMatches) {
        const clean = company.name.replace(/[^a-zA-Z0-9 ]/g, '').trim().split(/\s+/);
        const initials =
          clean.length >= 2
            ? ((clean[0]?.[0] || '') + (clean[1]?.[0] || '')).toUpperCase()
            : (clean[0] || 'CO').slice(0, 2).toUpperCase();

        suggestions.push({
          id: `brand-${company.id}`,
          label: company.name,
          subtitle: getCategoryDisplayName(company.equipmentCategories[0] || ''),
          kind: 'Brand',
          href: `/companies?q=${encodeURIComponent(company.name)}`,
          initials,
        });
      }
    }

    return suggestions.slice(0, 7);
  }, [searchTerm]);

  const handleSelectSuggestion = (href: string) => {
    setIsSearchOpen(false);
    setActiveResultIndex(-1);
    setShowMobileSearch(false);
    setMobileMenuOpen(false);
    router.push(href);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSearchOpen && activeResultIndex >= 0 && liveResults[activeResultIndex]) {
      handleSelectSuggestion(liveResults[activeResultIndex].href);
      return;
    }

    setIsSearchOpen(false);
    setActiveResultIndex(-1);
    setShowMobileSearch(false);
    setMobileMenuOpen(false);

    const trimmed = searchTerm.trim();
    if (!trimmed) {
      router.push(pathname === '/companies' ? '/companies' : '/categories');
      return;
    }

    if (pathname === '/companies') {
      router.push(`/companies?q=${encodeURIComponent(trimmed)}`);
      return;
    }

    router.push(`/categories?q=${encodeURIComponent(trimmed)}`);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setIsSearchOpen(false);
    setActiveResultIndex(-1);
    searchInputRef.current?.focus();
  };

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <div className="header-inner">
        {/* ZONE 1: LEFT NAVIGATION */}
        <nav className="nav-left-zone" aria-label="Primary Navigation">
          <ul className="nav-links">
            <li>
              <Link
                href="/"
                className={`nav-link ${pathname === '/' ? 'active' : ''}`}
                onClick={handleHomeClick}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/categories"
                className={`nav-link ${pathname === '/categories' || pathname?.startsWith('/categories/') ? 'active' : ''}`}
                title="Categories"
              >
                Categories
              </Link>
            </li>
            <li>
              <Link
                href="/companies"
                className={`nav-link ${pathname === '/companies' || pathname?.startsWith('/companies/') ? 'active' : ''}`}
                title="Manufacturers & Brands"
              >
                Companies
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className={`nav-link ${pathname === '/about' || pathname?.startsWith('/about/') ? 'active' : ''}`}
                title="About Jain Telecom"
              >
                About Us
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className={`nav-link ${pathname === '/contact' ? 'active' : ''}`}
                title="Contact"
              >
                Contact
              </Link>
            </li>
          </ul>
        </nav>

        {/* ZONE 2: CENTER LOGO */}
        <div className="nav-center-zone">
          <Link
            href="/"
            className="nav-center-logo"
            aria-label="Jain Telecom Home"
            onClick={handleHomeClick}
          >
            <Image
              src={'/logo.png'}
              alt="Jain Telecom Logo"
              width={38}
              height={38}
              priority
              className="nav-logo-image"
            />
            <span className="nav-brand-text">Jain Telecom</span>
          </Link>
        </div>

        {/* ZONE 3: RIGHT ACTIONS */}
        <div className="nav-right-zone">
          {/* Functional Search Bar */}
          <div className="nav-search-container" ref={searchContainerRef}>
            <form
              className="nav-search-form"
              role="search"
              onSubmit={handleSearchSubmit}
            >
              <div className="nav-search-bar">
                <button
                  type="submit"
                  className="nav-search-icon-btn"
                  aria-label="Submit search"
                >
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
                </button>
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search products…"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsSearchOpen(true);
                    setActiveResultIndex(-1);
                  }}
                  onFocus={() => {
                    if (searchTerm.trim()) setIsSearchOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (!isSearchOpen || liveResults.length === 0) return;
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setActiveResultIndex((prev) =>
                        prev < liveResults.length - 1 ? prev + 1 : 0,
                      );
                    } else if (e.key === 'ArrowUp') {
                      e.preventDefault();
                      setActiveResultIndex((prev) =>
                        prev > 0 ? prev - 1 : liveResults.length - 1,
                      );
                    } else if (e.key === 'Escape') {
                      setIsSearchOpen(false);
                      setActiveResultIndex(-1);
                    }
                  }}
                  className="nav-search-input"
                  aria-label="Search categories or brands"
                  autoComplete="off"
                />
                {searchTerm && (
                  <button
                    type="button"
                    className="nav-search-clear-btn"
                    onClick={handleClearSearch}
                    aria-label="Clear search text"
                  >
                    ✕
                  </button>
                )}
              </div>
            </form>

            {isSearchOpen && searchTerm.trim() && (
              <div className="nav-search-dropdown">
                {liveResults.length > 0 ? (
                  <>
                    <div className="nav-search-dropdown-header">
                      <span>Quick Results</span>
                      <span className="nav-search-badge">{liveResults.length} found</span>
                    </div>
                    <ul className="nav-search-results-list">
                      {liveResults.map((item, idx) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            className="nav-search-result-item"
                            style={
                              idx === activeResultIndex
                                ? { background: '#f0f7ff' }
                                : undefined
                            }
                            onClick={() => handleSelectSuggestion(item.href)}
                          >
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt=""
                                width={80}
                                height={80}
                                sizes="40px"
                                className="nav-search-result-img"
                              />
                            ) : (
                              <span
                                className="nav-search-result-img"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  background: '#eff6ff',
                                  color: '#0a4d97',
                                  fontWeight: 700,
                                  fontSize: '0.78rem',
                                }}
                                aria-hidden="true"
                              >
                                {item.initials || 'CO'}
                              </span>
                            )}
                            <div className="nav-search-result-info">
                              <div className="nav-search-result-name">{item.label}</div>
                              <div className="nav-search-result-meta">
                                <span className="nav-search-result-cat">{item.kind}</span>
                                <span
                                  style={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    maxWidth: '140px',
                                  }}
                                >
                                  {item.subtitle}
                                </span>
                              </div>
                            </div>
                            <span className="nav-search-result-arrow" aria-hidden="true">
                              →
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="nav-search-dropdown-footer"
                      onClick={() => handleSearchSubmit()}
                    >
                      <span>Search all for &ldquo;{searchTerm}&rdquo;</span>
                      <span>View Results →</span>
                    </button>
                  </>
                ) : (
                  <div className="nav-search-no-results">
                    <p>No categories or brands matching &ldquo;{searchTerm}&rdquo;</p>
                    <button
                      type="button"
                      className="nav-search-view-all-btn"
                      onClick={() => handleSelectSuggestion('/contact')}
                    >
                      Request Custom Equipment →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Authentication State */}
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Link
                href={getRoleLandingUrl(user)}
                className="nav-signin-link"
                style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                title="View your account portal"
              >
                <UserAvatar name={user?.name} version={user?.avatarVersion} size={26} />
                <span>{user?.name?.split(' ')[0] || 'Portal'}</span>
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="btn btn-outline btn-sm"
                style={{ fontSize: '0.75rem', padding: '0.35rem 0.65rem' }}
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link href="/login" className="nav-signin-link">
                Sign In
              </Link>
              <Link href="/register" className="btn btn-outline btn-sm" style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}>
                Register
              </Link>
            </div>
          )}

        </div>

        {/* MOBILE CONTROLS (Rendered for viewports <= 768px) */}
        <div className="nav-mobile-actions">
          <button
            type="button"
            onClick={() => {
              const nextState = !showMobileSearch;
              setShowMobileSearch(nextState);
              if (nextState) {
                setTimeout(() => mobileSearchInputRef.current?.focus(), 100);
              }
            }}
            className="nav-mobile-search-btn"
            aria-label="Search equipment"
          >
            <svg
              width="18"
              height="18"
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
          </button>
          <button
            type="button"
            className="nav-mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            )}
          </button>
        </div>

        {/* MOBILE SEARCH BANNER (When mobile search icon is toggled) */}
        {showMobileSearch && (
          <div className="nav-mobile-search-banner">
            <form onSubmit={handleSearchSubmit} className="nav-mobile-search-form">
              <input
                ref={mobileSearchInputRef}
                type="search"
                placeholder="Search categories or brands..."
                aria-label="Search categories or brands"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="nav-mobile-search-input"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                Search
              </button>
              <button
                type="button"
                className="nav-mobile-search-close"
                onClick={() => setShowMobileSearch(false)}
                aria-label="Close search"
              >
                ✕
              </button>
            </form>

            {searchTerm.trim() && (
              <div className="nav-mobile-search-results">
                {liveResults.length > 0 ? (
                  <ul className="nav-search-results-list" style={{ maxHeight: '240px' }}>
                    {liveResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="nav-search-result-item"
                          onClick={() => handleSelectSuggestion(item.href)}
                        >
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt=""
                              width={80}
                              height={80}
                              sizes="40px"
                              className="nav-search-result-img"
                            />
                          ) : (
                            <span
                              className="nav-search-result-img"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: '#eff6ff',
                                color: '#0a4d97',
                                fontWeight: 700,
                                fontSize: '0.78rem',
                              }}
                              aria-hidden="true"
                            >
                              {item.initials || 'CO'}
                            </span>
                          )}
                          <div className="nav-search-result-info">
                            <div className="nav-search-result-name">{item.label}</div>
                            <div className="nav-search-result-meta">
                              <span className="nav-search-result-cat">{item.kind}</span>
                              <span
                                style={{
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: '140px',
                                }}
                              >
                                {item.subtitle}
                              </span>
                            </div>
                          </div>
                          <span className="nav-search-result-arrow" aria-hidden="true">
                            →
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="nav-search-no-results" style={{ padding: '0.85rem 0.5rem' }}>
                    <p style={{ marginBottom: '0.4rem' }}>
                      No categories or brands matching &ldquo;{searchTerm}&rdquo;
                    </p>
                    <button
                      type="button"
                      className="nav-search-view-all-btn"
                      onClick={() => handleSelectSuggestion('/contact')}
                    >
                      Request Custom Equipment →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* MOBILE DROPDOWN DRAWER */}
        {mobileMenuOpen && (
          <nav className="nav-mobile-dropdown" aria-label="Mobile navigation">
            <div className="nav-mobile-links">
              <Link
                href="/"
                className={`nav-mobile-link ${pathname === '/' ? 'active' : ''}`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleHomeClick();
                }}
              >
                <span>Home</span>
                <span className="mobile-link-arrow">→</span>
              </Link>
              <Link
                href="/categories"
                className={`nav-mobile-link ${pathname === '/categories' || pathname?.startsWith('/categories/') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Categories</span>
                <span className="mobile-link-arrow">→</span>
              </Link>
              <Link
                href="/companies"
                className={`nav-mobile-link ${pathname === '/companies' || pathname?.startsWith('/companies/') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Companies</span>
                <span className="mobile-link-arrow">→</span>
              </Link>
              <Link
                href="/about"
                className={`nav-mobile-link ${pathname === '/about' || pathname?.startsWith('/about/') ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>About Us</span>
                <span className="mobile-link-arrow">→</span>
              </Link>
              <Link
                href="/contact"
                className={`nav-mobile-link ${pathname === '/contact' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Contact</span>
                <span className="mobile-link-arrow">→</span>
              </Link>
              <Link
                href="/locations"
                className={`nav-mobile-link ${pathname === '/locations' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Locations</span>
                <span className="mobile-link-arrow">→</span>
              </Link>
              <Link
                href="/careers"
                className={`nav-mobile-link ${pathname === '/careers' ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>Careers</span>
                <span className="mobile-link-arrow">→</span>
              </Link>
            </div>

            <div className="nav-mobile-divider" />
            <div className="nav-mobile-actions-list">
              <form
                className="nav-mobile-drawer-search-form"
                onSubmit={handleSearchSubmit}
              >
                <div className="nav-mobile-drawer-search-wrap">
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
                    type="search"
                    placeholder="Search categories or brands..."
                    aria-label="Search categories or brands"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="nav-mobile-drawer-input"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-sm">
                  Search
                </button>
              </form>

              {isAuthenticated ? (
                <>
                  <Link
                    href={getRoleLandingUrl(user)}
                    className="btn btn-secondary nav-mobile-action-btn"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>My Account ({user?.name?.split(' ')[0]})</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline nav-mobile-action-btn"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                  >
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="btn btn-secondary nav-mobile-action-btn"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/register"
                    className="btn btn-outline nav-mobile-action-btn"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>Create Account</span>
                  </Link>
                </>
              )}

            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
