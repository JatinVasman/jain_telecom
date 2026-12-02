import {
  AuthUser,
  AuthResponse,
  UserSession,
  RoleType,
} from '@rental-platform/types';
import { request } from '../lib/http';

export interface RegisterPayload {
  email: string;
  name: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  role: RoleType;
  termsAccepted: boolean;
  /** Optional profile picture as a resized JPEG data URL */
  avatar?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

class AuthService {
  /** Sign-in style calls: a 401 means "wrong credentials", not "session expired" */
  private publicRequest<T>(path: string, options: RequestInit): Promise<T> {
    return request<T>(`/auth${path}`, options, { renewSession: false });
  }

  private request<T>(path: string, options: RequestInit): Promise<T> {
    return request<T>(`/auth${path}`, options);
  }

  async register(payload: RegisterPayload): Promise<{ message: string; requiresVerification: boolean; email: string; emailSent: boolean }> {
    return this.publicRequest('/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async login(payload: LoginPayload): Promise<AuthResponse> {
    return this.publicRequest('/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async adminLogin(payload: LoginPayload): Promise<AuthResponse> {
    return this.publicRequest('/admin/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async logout(): Promise<{ message: string }> {
    return this.publicRequest('/logout', {
      method: 'POST',
    });
  }

  async getMe(): Promise<{ user: AuthUser }> {
    return this.request('/me', {
      method: 'GET',
    });
  }

  async verifyEmail(token: string): Promise<{ message: string; verified: boolean; email?: string }> {
    return this.publicRequest('/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  async resendVerification(email: string): Promise<{ message: string }> {
    return this.publicRequest('/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    return this.publicRequest('/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    return this.publicRequest('/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async changePassword(payload: ChangePasswordPayload): Promise<{ message: string }> {
    return this.request('/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getSessions(): Promise<{ sessions: UserSession[] }> {
    return this.request('/sessions', {
      method: 'GET',
    });
  }

  async updateAvatar(avatar: string): Promise<{ avatarVersion: string }> {
    return this.request('/me/avatar', { method: 'PUT', body: JSON.stringify({ avatar }) });
  }

  async removeAvatar(): Promise<{ message: string }> {
    return this.request('/me/avatar', { method: 'DELETE' });
  }

  async revokeSession(id: string): Promise<{ message: string }> {
    return this.request(`/sessions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  }
}

export const authService = new AuthService();
