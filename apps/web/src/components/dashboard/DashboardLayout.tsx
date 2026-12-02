'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../../context/auth-context';
import { UserAvatar } from '../UserAvatar';
import { RoleType } from '@rental-platform/types';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: string;
  href?: string;
  badge?: string | number;
  isComingSoon?: boolean;
}

export interface DashboardNavGroup {
  title?: string;
  items: DashboardNavItem[];
}

interface DashboardLayoutProps {
  roleTitle: string;
  roleBadge: string;
  roleColor?: string;
  navGroups: DashboardNavGroup[];
  activeItemId: string;
  onSelectItem?: (id: string) => void;
  children: React.ReactNode;
  actions?: React.ReactNode;
  statsBanner?: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  roleTitle,
  roleBadge,
  navGroups,
  activeItemId,
  onSelectItem,
  children,
  actions,
  statsBanner,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (item: DashboardNavItem) => {
    if (item.href) {
      router.push(item.href);
    } else if (onSelectItem) {
      onSelectItem(item.id);
    }
    setMobileMenuOpen(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 64px)', background: '#f8fafc' }}>
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 31, 77, 0.45)',
            zIndex: 9998,
            backdropFilter: 'blur(3px)',
          }}
        />
      )}

      {/* SIDEBAR NAVIGATION */}
      <aside
        style={{
          width: '270px',
          background: '#ffffff',
          borderRight: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          position: 'sticky',
          top: 'calc(var(--header-height) + 1.5rem)',
          height: 'calc(100vh - var(--header-height) - 1.5rem)',
          overflowY: 'auto',
          zIndex: 999,
          transition: 'transform 0.25s ease',
          boxShadow: '1px 0 3px rgba(0,0,0,0.02)',
        }}
        className={mobileMenuOpen ? 'dashboard-sidebar-open' : 'dashboard-sidebar-closed'}
      >
        {/* Role Identity Header */}
        <div
          style={{
            padding: '1.25rem 1.25rem 1rem',
            borderBottom: '1px solid #f1f5f9',
            background: 'linear-gradient(180deg, #f0f7ff 0%, #ffffff 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                background: '#eff6ff',
                color: '#00337e',
                border: '1px solid #bae6fd',
                padding: '0.2rem 0.6rem',
                borderRadius: '9999px',
              }}
            >
              {roleBadge}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Portal</span>
          </div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#001533', margin: '0 0 0.25rem' }}>
            {roleTitle}
          </h2>
          <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <UserAvatar name={user?.name} version={user?.avatarVersion} size={24} />
            <span>{user?.name || 'Authorized User'}</span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav style={{ padding: '0.85rem 0.75rem', flex: 1 }}>
          {navGroups.map((group, groupIdx) => (
            <div key={groupIdx} style={{ marginBottom: '1.25rem' }}>
              {group.title && (
                <div
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: '#94a3b8',
                    padding: '0.4rem 0.65rem',
                    marginBottom: '0.25rem',
                  }}
                >
                  {group.title}
                </div>
              )}
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {group.items.map((item) => {
                  const isActive = activeItemId === item.id || (item.href && pathname === item.href);
                  return (
                    <li key={item.id} style={{ marginBottom: '2px' }}>
                      <button
                        type="button"
                        onClick={() => handleNavClick(item)}
                        aria-current={isActive ? 'page' : undefined}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.6rem 0.75rem',
                          borderRadius: '8px',
                          border: 'none',
                          background: isActive ? '#00337e' : 'transparent',
                          color: isActive ? '#ffffff' : '#334155',
                          fontSize: '0.875rem',
                          fontWeight: isActive ? 600 : 500,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                          <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                          <span>{item.label}</span>
                        </div>
                        {item.badge !== undefined && (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              padding: '0.15rem 0.45rem',
                              borderRadius: '9999px',
                              background: isActive ? 'rgba(255,255,255,0.25)' : '#eff6ff',
                              color: isActive ? '#ffffff' : '#00337e',
                            }}
                          >
                            {item.badge}
                          </span>
                        )}
                        {item.isComingSoon && (
                          <span
                            style={{
                              fontSize: '0.62rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '0.1rem 0.35rem',
                              borderRadius: '4px',
                              background: '#f1f5f9',
                              color: '#94a3b8',
                            }}
                          >
                            Soon
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Sidebar Footer Controls */}
        <div style={{ padding: '0.85rem 1rem', borderTop: '1px solid #f1f5f9', background: '#fafbfc' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link
              href="/"
              style={{
                fontSize: '0.8rem',
                color: '#64748b',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <span>←</span>
              <span>Marketplace</span>
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '0.8rem',
                color: '#dc2626',
                fontWeight: 600,
                cursor: 'pointer',
                padding: '0.25rem 0.5rem',
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="dashboard-content" style={{ flex: 1, minWidth: 0, padding: '2rem 2.25rem 4rem' }}>
        {/* Top Control Bar with Mobile Toggle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="dashboard-mobile-toggle-btn"
              style={{
                display: 'none',
                padding: '0.5rem 0.75rem',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                fontSize: '1rem',
                cursor: 'pointer',
              }}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              ☰
            </button>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.15rem' }}>
                Jain Telecom Portal / <strong style={{ color: '#00337e' }}>{roleTitle}</strong>
              </div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#001533', margin: 0, letterSpacing: '-0.02em' }}>
                {navGroups.flatMap((g) => g.items).find((i) => i.id === activeItemId)?.label ?? roleTitle}
              </h1>
            </div>
          </div>

          {actions && <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>{actions}</div>}
        </div>

        {/* Optional Stats Banner */}
        {statsBanner && <div style={{ marginBottom: '1.75rem' }}>{statsBanner}</div>}

        {/* Content Body */}
        {children}
      </div>

      <style jsx>{`
        @media (max-width: 900px) {
          .dashboard-mobile-toggle-btn {
            display: block !important;
          }
          aside {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            bottom: 0 !important;
            z-index: 9999 !important;
            height: 100dvh !important;
          }
          .dashboard-sidebar-closed {
            transform: translateX(-100%);
          }
          .dashboard-sidebar-open {
            transform: translateX(0);
          }
          .dashboard-content {
            padding: 1.25rem 1rem 3rem !important;
          }
        }
      `}</style>
    </div>
  );
};
