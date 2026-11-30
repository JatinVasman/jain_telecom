'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  AuthUser,
  RoleType,
  ApprovalStatus,
  AccountStatus,
} from '@rental-platform/types';
import { authService, LoginPayload, RegisterPayload } from '../services/auth.service';
import { hasSessionHint, HttpError, setSessionHint } from '../lib/http';

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<{ requiresVerification: boolean; user?: AuthUser; redirectUrl?: string }>;
  adminLogin: (payload: LoginPayload) => Promise<{ requiresVerification: boolean; user?: AuthUser; redirectUrl?: string }>;
  register: (payload: RegisterPayload) => Promise<{ requiresVerification: boolean; email: string; message: string; emailSent: boolean }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasRole: (role: RoleType) => boolean;
  isRoleApproved: (role: RoleType) => boolean;
  getRoleLandingUrl: (user?: AuthUser | null) => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function getRoleLandingUrl(user?: AuthUser | null): string {
  if (!user || !user.roles || user.roles.length === 0) {
    return '/account';
  }

  // Prioritize administrative roles if approved
  const adminRoles = [
    RoleType.SUPER_ADMIN,
    RoleType.ADMIN,
    RoleType.OPERATIONS,
    RoleType.CATALOGUE_MANAGER,
    RoleType.FINANCE,
    RoleType.HR,
    RoleType.CUSTOMER_SUPPORT,
  ];

  const hasAdmin = user.roles.find(
    (r) => adminRoles.includes(r.name) && r.approvalStatus === ApprovalStatus.APPROVED,
  );
  if (hasAdmin) return '/admin';

  // Check specific functional roles
  const ownerRole = user.roles.find((r) => r.name === RoleType.PRODUCT_OWNER);
  if (ownerRole) return '/owner';

  const partnerRole = user.roles.find((r) => r.name === RoleType.PARTNER);
  if (partnerRole) return '/partner';

  const freelancerRole = user.roles.find((r) => r.name === RoleType.FREELANCER);
  if (freelancerRole) return '/technician';

  const jobSeekerRole = user.roles.find((r) => r.name === RoleType.JOB_SEEKER);
  if (jobSeekerRole) return '/applications';

  return '/account';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const refreshUser = useCallback(async () => {
    try {
      const response = await authService.getMe();
      setUser(response?.user ?? null);
      if (response?.user) setSessionHint(true);
    } catch (err) {
      setUser(null);
      if (err instanceof HttpError && err.status === 401) setSessionHint(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasSessionHint()) void refreshUser();
    else setLoading(false);
  }, [refreshUser]);

  const login = useCallback(async (payload: LoginPayload) => {
    const result = await authService.login(payload);

    if (result.requiresVerification) {
      return {
        requiresVerification: true,
        user: result.user,
        redirectUrl: `/verification-pending?email=${encodeURIComponent(payload.email)}`,
      };
    }

    setSessionHint(true);
    setUser(result.user);
    return {
      requiresVerification: false,
      user: result.user,
      redirectUrl: getRoleLandingUrl(result.user),
    };
  }, []);

  const adminLogin = useCallback(async (payload: LoginPayload) => {
    const result = await authService.adminLogin(payload);
    setSessionHint(true);
    setUser(result.user);
    return { requiresVerification: false, user: result.user, redirectUrl: '/admin' };
  }, []);

  const register = useCallback((payload: RegisterPayload) => authService.register(payload), []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (err) {
      console.warn('Logout API error:', err);
    } finally {
      setSessionHint(false);
      setUser(null);
      router.push('/login');
    }
  }, [router]);

  const hasRole = useCallback(
    (role: RoleType): boolean => {
      if (!user || !user.roles) return false;
      return user.roles.some((r) => r.name === role);
    },
    [user],
  );

  const isRoleApproved = useCallback(
    (role: RoleType): boolean => {
      if (!user || !user.roles) return false;
      return user.roles.some((r) => r.name === role && r.approvalStatus === ApprovalStatus.APPROVED);
    },
    [user],
  );

  const isAuthenticated = useMemo(() => {
    return !!user && user.status === AccountStatus.ACTIVE;
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      login,
      adminLogin,
      register,
      logout,
      refreshUser,
      hasRole,
      isRoleApproved,
      getRoleLandingUrl,
    }),
    [
      user,
      loading,
      isAuthenticated,
      login,
      adminLogin,
      register,
      logout,
      refreshUser,
      hasRole,
      isRoleApproved,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
