import { randomBytes } from 'crypto';

// Used only when JWT_SECRET is absent outside production. Random per process, so it can never
// be guessed from the source; access tokens are simply re-issued from the session cookie.
const EPHEMERAL_JWT_SECRET = randomBytes(48).toString('hex');

function resolveJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production' && (!secret || secret.length < 32)) {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production');
  }
  return secret || EPHEMERAL_JWT_SECRET;
}

function resolveTrustProxy(): boolean | number | string {
  const value = process.env.TRUST_PROXY || 'loopback';
  if (value === 'true' || value === 'false') return value === 'true';
  return /^\d+$/.test(value) ? Number(value) : value;
}

export interface AppConfig {
  nodeEnv: string;
  port: number;
  apiPrefix: string;
  apiUrl: string;
  webUrl: string;
  trustProxy: boolean | number | string;
  admin: {
    email: string;
    password?: string;
  };
  database: {
    url: string;
  };
  redis: {
    url: string;
  };
  cors: {
    origins: string[];
  };
  logging: {
    level: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
    refreshExpiresInDays: number;
  };
  auth: {
    cookieDomain?: string;
    secureCookie: boolean;
    googleClientId?: string;
    googleClientSecret?: string;
    googleCallbackUrl?: string;
  };
  email: {
    provider: string;
    fromEmail: string;
    fromName: string;
    smtpHost?: string;
    smtpPort?: number;
    smtpUser?: string;
    smtpPass?: string;
    enquiryNotifyEmail?: string;
  };
}

export default (): AppConfig => ({
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || process.env.API_PORT || '4000', 10),
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  apiUrl: process.env.API_URL || 'http://localhost:4000',
  webUrl: process.env.WEB_URL || 'http://localhost:3000',
  trustProxy: resolveTrustProxy(),
  admin: {
    email: (process.env.ADMIN_EMAIL || 'admin@jainsolutions.com').trim().toLowerCase(),
    password: process.env.ADMIN_PASSWORD || undefined,
  },
  database: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://postgres:postgres@localhost:5432/rental_marketplace?schema=public',
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  cors: {
    origins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',').map((o) => o.trim()),
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
  jwt: {
    secret: resolveJwtSecret(),
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresInDays: parseInt(process.env.JWT_REFRESH_DAYS || '7', 10),
  },
  auth: {
    cookieDomain: process.env.COOKIE_DOMAIN || undefined,
    secureCookie: process.env.NODE_ENV === 'production',
    googleClientId: process.env.GOOGLE_CLIENT_ID || undefined,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || undefined,
    googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:4000/api/v1/auth/google/callback',
  },
  email: {
    provider: process.env.EMAIL_PROVIDER || 'console',
    // Most SMTP providers only accept the mailbox you sign in with as the sender
    fromEmail:
      process.env.EMAIL_FROM ||
      (process.env.SMTP_USER?.includes('@') ? process.env.SMTP_USER : 'noreply@jainsolutions.local'),
    fromName: process.env.EMAIL_FROM_NAME || 'Jain Solutions Marketplace',
    smtpHost: process.env.SMTP_HOST || undefined,
    smtpPort: parseInt(process.env.SMTP_PORT || '587', 10),
    smtpUser: process.env.SMTP_USER || undefined,
    smtpPass: process.env.SMTP_PASS || undefined,
    enquiryNotifyEmail: process.env.ENQUIRY_NOTIFY_EMAIL || undefined,
  },
});
