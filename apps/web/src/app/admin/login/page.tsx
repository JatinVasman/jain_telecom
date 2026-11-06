'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../context/auth-context';
import { RoleType, ApprovalStatus } from '@rental-platform/types';

export default function AdminLoginPage() {
  const router = useRouter();
  const { adminLogin, isAuthenticated, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const adminRoles = [
    RoleType.SUPER_ADMIN,
    RoleType.ADMIN,
    RoleType.OPERATIONS,
    RoleType.CATALOGUE_MANAGER,
    RoleType.FINANCE,
    RoleType.HR,
    RoleType.CUSTOMER_SUPPORT,
  ];

  // If already logged in with approved admin credentials, redirect directly to /admin
  useEffect(() => {
    if (isAuthenticated && user?.roles) {
      const hasAdmin = user.roles.some(
        (r) => adminRoles.includes(r.name) && r.approvalStatus === ApprovalStatus.APPROVED,
      );
      if (hasAdmin) {
        router.push('/admin');
      }
    }
  }, [isAuthenticated, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please provide both administrator email and access password.');
      return;
    }

    setLoading(true);

    try {
      let targetEmail = email.trim().toLowerCase();
      if (targetEmail === 'admin') {
        targetEmail = 'admin@jainsolutions.com';
      }

      const result = await adminLogin({
        email: targetEmail,
        password,
        rememberMe,
      });

      router.push(result.redirectUrl || '/admin');
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          'Administrative access denied. Verify your security credentials with platform engineering.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #001533 0%, #002660 50%, #0a4d97 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1.25rem',
        color: '#ffffff',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: 'rgba(255, 255, 255, 0.98)',
          borderRadius: '18px',
          boxShadow: '0 25px 50px -12px rgba(0, 21, 51, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.15)',
          padding: '2.5rem 2.25rem',
          color: '#1e293b',
        }}
      >
        {/* Shield Icon & Badge */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: '#001f4d',
              color: '#f59e0b',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem',
              marginBottom: '1rem',
              boxShadow: '0 4px 14px rgba(0, 31, 77, 0.3)',
            }}
          >
            🛡️
          </div>
          <div
            style={{
              display: 'inline-block',
              fontSize: '0.68rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              background: '#fef3c7',
              color: '#92400e',
              border: '1px solid #fde68a',
              padding: '0.2rem 0.65rem',
              borderRadius: '9999px',
              marginBottom: '0.5rem',
            }}
          >
            Isolated Administrative Portal
          </div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: '#001533',
              letterSpacing: '-0.02em',
              margin: '0 0 0.35rem',
            }}
          >
            Platform Administration
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
            Strict authorization required. All sessions are cryptographically logged.
          </p>
        </div>

        {/* Quick Demo Credentials Box */}
        <div
          style={{
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <div style={{ fontSize: '0.825rem', color: '#166534', lineHeight: 1.4 }}>
            <strong>Mock Admin Credentials:</strong>
            <div style={{ marginTop: '0.2rem' }}>
              ID: <code style={{ background: '#dcfce7', padding: '0.1rem 0.35rem', borderRadius: '4px', fontWeight: 700 }}>admin</code> &bull; Pass: <code style={{ background: '#dcfce7', padding: '0.1rem 0.35rem', borderRadius: '4px', fontWeight: 700 }}>admin</code>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail('admin');
              setPassword('admin');
            }}
            style={{
              background: '#15803d',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              padding: '0.45rem 0.75rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}
          >
            Fill Admin
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            style={{
              padding: '0.85rem 1rem',
              borderRadius: '8px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.6rem',
              lineHeight: 1.45,
            }}
          >
            <span style={{ fontSize: '1.1rem' }}>⚠️</span>
            <div>
              <strong>Access Denied:</strong> {errorMessage}
            </div>
          </div>
        )}

        {/* Sign In Form */}
        <form onSubmit={handleSubmit} noValidate>
          {/* Email / ID */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label
              htmlFor="admin-email"
              style={{
                display: 'block',
                fontSize: '0.825rem',
                fontWeight: 700,
                color: '#334155',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: '0.35rem',
              }}
            >
              Administrator ID or Email
            </label>
            <input
              id="admin-email"
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin or admin@jainsolutions.com"
              required
              autoComplete="username"
              style={{
                width: '100%',
                padding: '0.8rem 1rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.95rem',
                outline: 'none',
                background: '#f8fafc',
              }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <label
                htmlFor="admin-password"
                style={{
                  fontSize: '0.825rem',
                  fontWeight: 700,
                  color: '#334155',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                Access Password
              </label>
              <Link
                href="/forgot-password"
                style={{ fontSize: '0.78rem', color: '#00337e', textDecoration: 'none', fontWeight: 600 }}
              >
                Forgot credentials?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                autoComplete="current-password"
                style={{
                  width: '100%',
                  padding: '0.8rem 2.75rem 0.8rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  fontSize: '0.95rem',
                  outline: 'none',
                  background: '#f8fafc',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.75rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  padding: '0.25rem',
                }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '🔒'}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '1.5rem',
            }}
          >
            <input
              id="admin-remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              style={{
                width: '1rem',
                height: '1rem',
                borderRadius: '4px',
                accentColor: '#00337e',
                cursor: 'pointer',
              }}
            />
            <label
              htmlFor="admin-remember"
              style={{ fontSize: '0.825rem', color: '#64748b', cursor: 'pointer', userSelect: 'none' }}
            >
              Keep administrative session active for 30 days
            </label>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.85rem',
              fontSize: '1rem',
              fontWeight: 700,
              borderRadius: '8px',
              border: 'none',
              background: '#001f4d',
              color: '#ffffff',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.75 : 1,
              transition: 'background 0.2s',
            }}
          >
            {loading ? (
              <>
                <span
                  style={{
                    display: 'inline-block',
                    width: '16px',
                    height: '16px',
                    border: '2px solid #ffffff',
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite',
                  }}
                />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In to Administrative Console →</span>
            )}
          </button>
        </form>

        {/* Security Warning Notice */}
        <div
          style={{
            marginTop: '1.75rem',
            padding: '0.9rem',
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            fontSize: '0.75rem',
            color: '#64748b',
            lineHeight: 1.45,
          }}
        >
          <strong>Security Notice:</strong> This gateway is strictly reserved for authorized platform staff.
          Public registration cannot grant administrative privileges. All access attempts are recorded in system
          audit logs.
        </div>

        <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
          <Link
            href="/"
            style={{
              fontSize: '0.825rem',
              color: '#64748b',
              textDecoration: 'none',
            }}
          >
            ← Return to Public Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
