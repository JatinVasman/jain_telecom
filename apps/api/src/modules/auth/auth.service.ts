import {
  Injectable,
  Logger,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';
import { EmailService } from './email.service';
import { RegisterDto } from './dto/register.dto';
import { ParsedAvatar, parseAvatarDataUrl } from './avatar';
import { LoginDto } from './dto/login.dto';
import {
  AccountStatus,
  RoleType,
  ApprovalStatus,
  AuthUser,
  AuthResponse,
  AuthTokenPayload,
  UserSession,
  AdminUserListItem,
} from '@rental-platform/types';

// In-Memory fallback store for environments without a running PostgreSQL instance
interface InMemoryUser {
  id: string;
  email: string;
  phone?: string;
  name: string;
  passwordHash: string;
  status: AccountStatus;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  roles: Array<{
    id: string;
    roleId: string;
    roleName: RoleType;
    approvalStatus: ApprovalStatus;
    assignedAt: Date;
  }>;
  avatar?: ParsedAvatar & { updatedAt: Date };
}

interface InMemoryToken {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

interface InMemorySession {
  id: string;
  userId: string;
  tokenHash: string;
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export const ADMIN_ROLES: RoleType[] = [
  RoleType.SUPER_ADMIN,
  RoleType.ADMIN,
  RoleType.OPERATIONS,
  RoleType.CATALOGUE_MANAGER,
  RoleType.FINANCE,
  RoleType.HR,
  RoleType.CUSTOMER_SUPPORT,
];

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;
const MAX_TRACKED_KEYS = 10_000;

// Compared against when an account does not exist, so response time does not reveal it.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), 12);

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  // In-Memory cache/fallback for resilience
  private memoryUsers: Map<string, InMemoryUser> = new Map();
  private memorySessions: Map<string, InMemorySession> = new Map();
  private memoryEmailTokens: Map<string, InMemoryToken> = new Map();
  private memoryPasswordTokens: Map<string, InMemoryToken> = new Map();

  // Failed login attempts for rate limiting: ip/email -> { count, lockedUntil }
  private failedAttempts: Map<string, { count: number; lockedUntil: number }> = new Map();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {
    void this.seedDefaultRoles().then(() => this.seedDefaultAdmin());
  }

  private get isProduction(): boolean {
    return this.configService.get<string>('nodeEnv') === 'production';
  }

  /**
   * The in-memory store is a development convenience only. In production a missing
   * database must fail loudly instead of silently creating accounts that vanish on restart.
   */
  private async isDatabaseReady(): Promise<boolean> {
    const healthy = await this.prisma.isHealthy();
    if (!healthy && this.isProduction) {
      throw new ServiceUnavailableException(
        'The service is temporarily unavailable. Please try again shortly.',
      );
    }
    return healthy;
  }

  private handleDatabaseFailure(operation: string, err: unknown): void {
    if (err instanceof HttpException) throw err;
    this.logger.warn(`PostgreSQL ${operation} failed: ${(err as Error).message}`);
    if (this.isProduction) {
      throw new ServiceUnavailableException(
        'The service is temporarily unavailable. Please try again shortly.',
      );
    }
  }

  private hashToken(raw: string): string {
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  private generateRandomToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  private checkRateLimit(key: string): void {
    const record = this.failedAttempts.get(key);
    if (!record) return;

    if (record.lockedUntil > Date.now()) {
      const waitSeconds = Math.ceil((record.lockedUntil - Date.now()) / 1000);
      throw new HttpException(
        `Too many failed attempts. Please wait ${waitSeconds} seconds before trying again.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // An expired lock starts a fresh attempt window
    if (record.lockedUntil > 0) this.failedAttempts.delete(key);
  }

  private recordFailedAttempt(key: string): void {
    const record = this.failedAttempts.get(key) || { count: 0, lockedUntil: 0 };
    record.count += 1;
    if (record.count >= MAX_FAILED_ATTEMPTS) {
      record.lockedUntil = Date.now() + LOCKOUT_MS;
      this.logger.warn(`Rate limit triggered for key ${key}. Temporary lock applied.`);
    }
    if (this.failedAttempts.size >= MAX_TRACKED_KEYS && !this.failedAttempts.has(key)) {
      const oldest = this.failedAttempts.keys().next().value;
      if (oldest !== undefined) this.failedAttempts.delete(oldest);
    }
    this.failedAttempts.set(key, record);
  }

  private clearFailedAttempts(key: string): void {
    this.failedAttempts.delete(key);
  }

  /**
   * Seed baseline roles in DB if connected
   */
  private async seedDefaultRoles() {
    try {
      if (!(await this.prisma.isHealthy())) return;

      const roles = Object.values(RoleType);
      for (const roleName of roles) {
        await this.prisma.role.upsert({
          where: { name: roleName as any },
          update: {},
          create: {
            name: roleName as any,
            description: `Default system role for ${roleName}`,
          },
        });
      }
      this.logger.log('Default RBAC roles verified in PostgreSQL.');
    } catch {
      // Prisma offline or schema not migrated yet; graceful fallback
    }
  }

  async ensureDefaultAdmin(): Promise<void> {
    await this.seedDefaultAdmin();
  }

  /**
   * Create the initial Super Administrator from ADMIN_EMAIL / ADMIN_PASSWORD.
   * An existing account is never modified, so a changed password survives restarts.
   */
  private async seedDefaultAdmin() {
    try {
      const email = this.configService.get<string>('admin.email', 'admin@jaintelecom.com');
      const configuredPassword = this.configService.get<string>('admin.password');

      if (!configuredPassword && this.isProduction) {
        this.logger.log('ADMIN_PASSWORD is not set; skipping administrator bootstrap.');
        return;
      }

      if (await this.findUserByEmail(email)) return;

      const password = configuredPassword || crypto.randomBytes(12).toString('base64url');
      await this.provisionAdminUser({
        email,
        name: 'Platform Super Administrator',
        password,
        role: RoleType.SUPER_ADMIN,
      });

      if (configuredPassword) {
        this.logger.log(`Administrator account ready: ${email}`);
      } else if (this.configService.get<string>('nodeEnv') === 'development') {
        this.logger.warn(
          `ADMIN_PASSWORD is not set. Temporary development administrator: ${email} / ${password}`,
        );
      }
    } catch (err: unknown) {
      this.logger.warn(`Failed to seed administrator: ${(err as Error).message}`);
    }
  }

  /**
   * Secure backend provisioning method for administrative accounts
   */
  async provisionAdminUser(params: {
    email: string;
    name: string;
    password: string;
    role: RoleType;
    phone?: string;
  }): Promise<{ id: string; email: string; role: RoleType }> {
    if (!ADMIN_ROLES.includes(params.role)) {
      throw new BadRequestException(`Role ${params.role} is not a valid administrative role`);
    }

    const normalizedEmail = params.email.trim().toLowerCase();
    const existing = await this.findUserWithRolesByEmail(normalizedEmail);
    const passwordHash = await bcrypt.hash(params.password, 12);
    const isHealthy = await this.isDatabaseReady();

    if (existing) {
      // If user already exists, ensure the admin role is attached and approved
      if (isHealthy) {
        try {
          const role = await this.prisma.role.upsert({
            where: { name: params.role as any },
            update: {},
            create: { name: params.role as any, description: `System role for ${params.role}` },
          });

          await this.prisma.userRole.upsert({
            where: {
              userId_roleId: {
                userId: existing.id,
                roleId: role.id,
              },
            },
            update: {
              approvalStatus: ApprovalStatus.APPROVED,
              approvedAt: new Date(),
              approvedBy: 'SYSTEM_PROVISIONER',
            },
            create: {
              userId: existing.id,
              roleId: role.id,
              approvalStatus: ApprovalStatus.APPROVED,
              approvedAt: new Date(),
              approvedBy: 'SYSTEM_PROVISIONER',
            },
          });

          await this.prisma.user.update({
            where: { id: existing.id },
            data: {
              status: AccountStatus.ACTIVE,
              emailVerifiedAt: new Date(),
              passwordHash,
            },
          });
        } catch (err: unknown) {
          this.handleDatabaseFailure('admin provisioning', err);
        }
      }

      // Update in-memory user
      const memUser = this.memoryUsers.get(existing.id);
      if (memUser) {
        memUser.passwordHash = passwordHash;
        memUser.status = AccountStatus.ACTIVE;
        memUser.emailVerifiedAt = new Date();
        const existingRoleIndex = memUser.roles.findIndex((r) => r.roleName === params.role);
        if (existingRoleIndex >= 0 && memUser.roles[existingRoleIndex]) {
          memUser.roles[existingRoleIndex]!.approvalStatus = ApprovalStatus.APPROVED;
        } else {
          memUser.roles.push({
            id: crypto.randomUUID(),
            roleId: crypto.randomUUID(),
            roleName: params.role,
            approvalStatus: ApprovalStatus.APPROVED,
            assignedAt: new Date(),
          });
        }
      }
      return { id: existing.id, email: normalizedEmail, role: params.role };
    }

    // Create brand new administrative user
    const userId = crypto.randomUUID();
    if (isHealthy) {
      try {
        const role = await this.prisma.role.upsert({
          where: { name: params.role as any },
          update: {},
          create: { name: params.role as any, description: `System role for ${params.role}` },
        });

        const createdUser = await this.prisma.user.create({
          data: {
            id: userId,
            email: normalizedEmail,
            name: params.name.trim(),
            phone: params.phone?.trim() || null,
            passwordHash,
            status: AccountStatus.ACTIVE,
            emailVerifiedAt: new Date(),
            roles: {
              create: {
                roleId: role.id,
                approvalStatus: ApprovalStatus.APPROVED,
                approvedAt: new Date(),
                approvedBy: 'SYSTEM_PROVISIONER',
              },
            },
            auditLogs: {
              create: {
                event: 'ADMIN_PROVISIONED',
                metadata: { role: params.role, provisionedBy: 'SYSTEM' },
              },
            },
          },
        });
        return { id: createdUser.id, email: createdUser.email, role: params.role };
      } catch (err: unknown) {
        this.handleDatabaseFailure('admin provisioning', err);
      }
    }

    // In-memory creation
    const inMemoryUser: InMemoryUser = {
      id: userId,
      email: normalizedEmail,
      phone: params.phone?.trim(),
      name: params.name.trim(),
      passwordHash,
      status: AccountStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      phoneVerifiedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      roles: [
        {
          id: crypto.randomUUID(),
          roleId: crypto.randomUUID(),
          roleName: params.role,
          approvalStatus: ApprovalStatus.APPROVED,
          assignedAt: new Date(),
        },
      ],
    };
    this.memoryUsers.set(userId, inMemoryUser);
    this.logger.log(`Provisioned in-memory administrative user ${normalizedEmail} with ${params.role}`);
    return { id: userId, email: normalizedEmail, role: params.role };
  }

  /**
   * Register a new user
   */
  async register(
    dto: RegisterDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{
    message: string;
    requiresVerification: boolean;
    email: string;
    emailSent: boolean;
  }> {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }
    const avatar = dto.avatar ? parseAvatarDataUrl(dto.avatar) : null;

    const normalizedEmail = dto.email.trim().toLowerCase();

    // Check if email already exists
    const existing = await this.findUserByEmail(normalizedEmail);
    if (existing) {
      throw new ConflictException('An account with this email address already exists');
    }

    // Hash password with bcrypt (12 rounds)
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Initial role status:
    // CUSTOMER role is automatically APPROVED upon email verification.
    // PRODUCT_OWNER, PARTNER, FREELANCER, JOB_SEEKER require explicit approval, so they start PENDING_REVIEW.
    const initialApproval =
      dto.role === RoleType.CUSTOMER ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING_REVIEW;

    const rawVerificationToken = this.generateRandomToken();
    const tokenHash = this.hashToken(rawVerificationToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const isHealthy = await this.isDatabaseReady();

    if (isHealthy) {
      try {
        // Find or create role
        const role = await this.prisma.role.upsert({
          where: { name: dto.role as any },
          update: {},
          create: {
            name: dto.role as any,
            description: `System role for ${dto.role}`,
          },
        });

        // Create user with role assignment and verification token
        const createdUser = await this.prisma.user.create({
          data: {
            email: normalizedEmail,
            name: dto.name.trim(),
            phone: dto.phone?.trim() || null,
            passwordHash,
            status: AccountStatus.PENDING_VERIFICATION,
            roles: {
              create: {
                roleId: role.id,
                approvalStatus: initialApproval,
              },
            },
            emailTokens: {
              create: {
                tokenHash,
                expiresAt,
              },
            },
            ...(avatar && { avatar: { create: avatar } }),
            auditLogs: {
              create: {
                event: 'REGISTER',
                ipAddress,
                userAgent,
                metadata: { role: dto.role, initialApproval },
              },
            },
          },
        });

        return this.completeRegistration(createdUser, rawVerificationToken);
      } catch (err: unknown) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
          throw new ConflictException('An account with this email address already exists');
        }
        this.handleDatabaseFailure('registration', err);
      }
    }

    // In-Memory store fallback
    const userId = crypto.randomUUID();
    const inMemoryUser: InMemoryUser = {
      id: userId,
      email: normalizedEmail,
      phone: dto.phone?.trim(),
      name: dto.name.trim(),
      passwordHash,
      status: AccountStatus.PENDING_VERIFICATION,
      emailVerifiedAt: null,
      phoneVerifiedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      roles: [
        {
          id: crypto.randomUUID(),
          roleId: crypto.randomUUID(),
          roleName: dto.role,
          approvalStatus: initialApproval,
          assignedAt: new Date(),
        },
      ],
      ...(avatar && { avatar: { ...avatar, updatedAt: new Date() } }),
    };
    this.memoryUsers.set(userId, inMemoryUser);

    this.memoryEmailTokens.set(tokenHash, {
      id: crypto.randomUUID(),
      userId,
      tokenHash,
      expiresAt,
      usedAt: null,
      createdAt: new Date(),
    });

    return this.completeRegistration(inMemoryUser, rawVerificationToken);
  }

  private async completeRegistration(user: { email: string; name: string }, rawToken: string) {
    const emailSent = await this.emailService.sendVerificationEmail(
      user.email,
      user.name,
      rawToken,
    );
    return {
      message: emailSent
        ? 'Registration successful! Please check your email to verify your account before accessing protected services.'
        : 'Your account was created, but we could not send the verification email. Please request a new link.',
      requiresVerification: true,
      email: user.email,
      emailSent,
    };
  }

  /**
   * Login user with credentials
   */
  async login(
    dto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ response: AuthResponse; rawSessionToken: string }> {
    const email = dto.email.trim().toLowerCase();
    const rateLimitKey = `${ipAddress || 'unknown'}:${email}`;
    const user = await this.verifyCredentials(
      email,
      dto.password,
      rateLimitKey,
      'Invalid email or password',
    );

    // Account status checks
    if (user.status === AccountStatus.SUSPENDED) {
      throw new ForbiddenException(
        'Your account has been suspended. Please contact customer support.',
      );
    }
    if (user.status === AccountStatus.DEACTIVATED) {
      throw new ForbiddenException('This account has been deactivated.');
    }

    this.clearFailedAttempts(rateLimitKey);

    // Check verification status
    if (user.status === AccountStatus.PENDING_VERIFICATION || !user.emailVerifiedAt) {
      return {
        response: {
          user: this.sanitizeUser(user),
          accessToken: '',
          requiresVerification: true,
          message: 'Please verify your email address to complete your account activation.',
        },
        rawSessionToken: '',
      };
    }

    const { accessToken, rawSessionToken } = await this.issueSession(user, 'LOGIN_SUCCESS', {
      rememberMe: dto.rememberMe,
      ipAddress,
      userAgent,
    });

    return {
      response: {
        user: this.sanitizeUser(user),
        accessToken,
        requiresVerification: false,
        message: 'Login successful',
      },
      rawSessionToken,
    };
  }

  /**
   * Dedicated Admin Authentication
   * Validates credentials and strictly requires an APPROVED administrative role
   */
  async adminLogin(
    dto: LoginDto,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ response: AuthResponse; rawSessionToken: string }> {
    const email = dto.email.trim().toLowerCase();
    const rateLimitKey = `admin:${ipAddress || 'unknown'}:${email}`;
    const user = await this.verifyCredentials(
      email,
      dto.password,
      rateLimitKey,
      'Invalid administrative credentials',
    );

    // Account status checks
    if (user.status === AccountStatus.SUSPENDED) {
      throw new ForbiddenException(
        'This administrative account has been suspended by system controls.',
      );
    }
    if (user.status === AccountStatus.DEACTIVATED) {
      throw new ForbiddenException('This administrative account has been deactivated.');
    }

    // CRITICAL: Strict independent validation of administrative role with APPROVED status
    const hasApprovedAdminRole = user.roles.some(
      (r) => ADMIN_ROLES.includes(r.name) && r.approvalStatus === ApprovalStatus.APPROVED,
    );

    if (!hasApprovedAdminRole) {
      this.recordFailedAttempt(rateLimitKey);
      this.logger.warn(
        `Unauthorized administrative access attempt by non-admin user ${user.email} from ${ipAddress || 'unknown'}`,
      );
      throw new ForbiddenException(
        'Access denied: You do not have authorized administrative permissions for this portal.',
      );
    }

    this.clearFailedAttempts(rateLimitKey);

    const { accessToken, rawSessionToken } = await this.issueSession(user, 'ADMIN_LOGIN_SUCCESS', {
      rememberMe: dto.rememberMe,
      ipAddress,
      userAgent,
      metadata: { roles: user.roles.map((r) => r.name) },
    });

    return {
      response: {
        user: this.sanitizeUser(user),
        accessToken,
        requiresVerification: false,
        message: 'Admin authentication successful',
      },
      rawSessionToken,
    };
  }

  /**
   * Exchange a valid session cookie for a fresh short-lived access token
   */
  async refreshSession(
    rawSessionToken?: string,
  ): Promise<{ user: AuthUser; accessToken: string }> {
    const session = rawSessionToken
      ? await this.findActiveSession({ tokenHash: this.hashToken(rawSessionToken) })
      : null;
    const user = session ? await this.getUserById(session.userId) : null;

    if (!session || !user || user.status !== AccountStatus.ACTIVE) {
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }

    return { user, accessToken: await this.signAccessToken(user, session.id) };
  }

  /**
   * Whether the session an access token was issued for is still valid (not revoked or expired)
   */
  async isSessionActive(sessionId: string): Promise<boolean> {
    return (await this.findActiveSession({ id: sessionId })) !== null;
  }

  private async verifyCredentials(
    email: string,
    password: string,
    rateLimitKey: string,
    failureMessage: string,
  ) {
    this.checkRateLimit(rateLimitKey);

    const user = await this.findUserWithRolesByEmail(email);
    const passwordValid = await bcrypt.compare(password, user?.passwordHash || DUMMY_PASSWORD_HASH);

    if (!user || !user.passwordHash || !passwordValid) {
      this.recordFailedAttempt(rateLimitKey);
      throw new UnauthorizedException(failureMessage);
    }
    return user;
  }

  private async issueSession(
    user: { id: string; email: string; status: string; roles: Array<{ name: RoleType }> },
    event: string,
    context: {
      rememberMe?: boolean;
      ipAddress?: string;
      userAgent?: string;
      metadata?: Prisma.InputJsonValue;
    },
  ): Promise<{ accessToken: string; rawSessionToken: string }> {
    const id = crypto.randomUUID();
    const rawSessionToken = this.generateRandomToken();
    const tokenHash = this.hashToken(rawSessionToken);
    const durationDays = context.rememberMe ? 30 : 7;
    const expiresAt = new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    const { ipAddress, userAgent, metadata } = context;
    let persisted = false;

    if (await this.isDatabaseReady()) {
      try {
        await this.prisma.session.create({
          data: { id, userId: user.id, tokenHash, userAgent, ipAddress, expiresAt },
        });
        persisted = true;
        await this.prisma.authAuditLog.create({
          data: { userId: user.id, event, ipAddress, userAgent, metadata },
        });
      } catch (err: unknown) {
        this.handleDatabaseFailure('session creation', err);
      }
    }

    if (!persisted) {
      this.memorySessions.set(tokenHash, {
        id,
        userId: user.id,
        tokenHash,
        userAgent,
        ipAddress,
        expiresAt,
        revokedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    return { accessToken: await this.signAccessToken(user, id), rawSessionToken };
  }

  private async signAccessToken(
    user: { id: string; email: string; status: string; roles: Array<{ name: RoleType }> },
    sessionId: string,
  ): Promise<string> {
    const payload: AuthTokenPayload = {
      sub: user.id,
      sid: sessionId,
      email: user.email,
      status: user.status as AccountStatus,
      roles: user.roles.map((r) => r.name),
    };
    return this.jwtService.signAsync(payload);
  }

  private async findActiveSession(
    where: { id: string } | { tokenHash: string },
  ): Promise<{ id: string; userId: string } | null> {
    const now = new Date();

    if (await this.isDatabaseReady()) {
      try {
        const session = await this.prisma.session.findFirst({
          where: { ...where, revokedAt: null, expiresAt: { gt: now } },
          select: { id: true, userId: true },
        });
        if (session) return session;
      } catch (err: unknown) {
        this.handleDatabaseFailure('session lookup', err);
      }
    }

    for (const s of this.memorySessions.values()) {
      const matches = 'id' in where ? s.id === where.id : s.tokenHash === where.tokenHash;
      if (matches && !s.revokedAt && s.expiresAt > now) return { id: s.id, userId: s.userId };
    }
    return null;
  }

  private async revokeUserSessions(userId: string, exceptSessionId?: string): Promise<void> {
    if (await this.isDatabaseReady()) {
      try {
        await this.prisma.session.updateMany({
          where: {
            userId,
            revokedAt: null,
            ...(exceptSessionId ? { id: { not: exceptSessionId } } : {}),
          },
          data: { revokedAt: new Date() },
        });
      } catch (err: unknown) {
        this.handleDatabaseFailure('session revocation', err);
      }
    }
    for (const s of this.memorySessions.values()) {
      if (s.userId === userId && s.id !== exceptSessionId) s.revokedAt = new Date();
    }
  }

  /**
   * Verify email via token
   */
  async verifyEmail(
    rawToken: string,
    ipAddress?: string,
  ): Promise<{ message: string; verified: boolean; email?: string }> {
    const tokenHash = this.hashToken(rawToken);
    const isHealthy = await this.isDatabaseReady();

    if (isHealthy) {
      try {
        const tokenRecord = await this.prisma.emailVerificationToken.findUnique({
          where: { tokenHash },
          include: { user: { include: { roles: { include: { role: true } } } } },
        });

        if (!tokenRecord) {
          throw new BadRequestException('Invalid or expired verification token');
        }

        if (tokenRecord.usedAt) {
          return {
            message: 'This email address has already been verified.',
            verified: true,
            email: tokenRecord.user.email,
          };
        }

        if (tokenRecord.expiresAt < new Date()) {
          throw new BadRequestException('This verification link has expired. Please request a new one.');
        }

        // Mark token used
        await this.prisma.emailVerificationToken.update({
          where: { id: tokenRecord.id },
          data: { usedAt: new Date() },
        });

        // Activate user
        await this.prisma.user.update({
          where: { id: tokenRecord.userId },
          data: {
            status: AccountStatus.ACTIVE,
            emailVerifiedAt: new Date(),
          },
        });

        // For CUSTOMER roles, approve role automatically
        for (const userRole of tokenRecord.user.roles) {
          if (userRole.role.name === (RoleType.CUSTOMER as any)) {
            await this.prisma.userRole.update({
              where: { id: userRole.id },
              data: { approvalStatus: ApprovalStatus.APPROVED, approvedAt: new Date() },
            });
          }
        }

        await this.prisma.authAuditLog.create({
          data: {
            userId: tokenRecord.userId,
            event: 'EMAIL_VERIFIED',
            ipAddress,
          },
        });

        return {
          message: 'Your email address has been successfully verified! You may now log in.',
          verified: true,
          email: tokenRecord.user.email,
        };
      } catch (err: unknown) {
        if (err instanceof BadRequestException) throw err;
        this.handleDatabaseFailure('verification', err);
      }
    }

    // In-memory verification fallback
    const memToken = this.memoryEmailTokens.get(tokenHash);
    if (!memToken) {
      throw new BadRequestException('Invalid or expired verification token');
    }
    if (memToken.usedAt) {
      return {
        message: 'This email address has already been verified.',
        verified: true,
      };
    }
    if (memToken.expiresAt < new Date()) {
      throw new BadRequestException('This verification link has expired. Please request a new one.');
    }

    memToken.usedAt = new Date();
    const user = this.memoryUsers.get(memToken.userId);
    if (user) {
      user.status = AccountStatus.ACTIVE;
      user.emailVerifiedAt = new Date();
      for (const r of user.roles) {
        if (r.roleName === RoleType.CUSTOMER) {
          r.approvalStatus = ApprovalStatus.APPROVED;
        }
      }
    }

    return {
      message: 'Your email address has been successfully verified! You may now log in.',
      verified: true,
      email: user?.email,
    };
  }

  /**
   * Resend verification email with rate limiting
   */
  async resendVerification(email: string, ipAddress?: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.findUserByEmail(normalizedEmail);

    // Generic safe response to prevent email enumeration
    const genericResponse = {
      message: 'If your email is registered and unverified, a new verification link has been sent.',
    };

    if (!user) {
      return genericResponse;
    }

    if (user.emailVerifiedAt && user.status !== AccountStatus.PENDING_VERIFICATION) {
      return genericResponse;
    }

    const rawToken = this.generateRandomToken();
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        await this.prisma.emailVerificationToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        });
        await this.prisma.authAuditLog.create({
          data: {
            userId: user.id,
            event: 'RESEND_VERIFICATION',
            ipAddress,
          },
        });
      } catch (err: unknown) {
        this.handleDatabaseFailure('resend verification', err);
      }
    }

    this.memoryEmailTokens.set(tokenHash, {
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash,
      expiresAt,
      usedAt: null,
      createdAt: new Date(),
    });

    // Not awaited: response time must not reveal whether the account exists
    void this.emailService.sendVerificationEmail(user.email, user.name, rawToken);

    return genericResponse;
  }

  /**
   * Initiate forgot password flow
   */
  async forgotPassword(email: string, ipAddress?: string): Promise<{ message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.findUserByEmail(normalizedEmail);

    const genericResponse = {
      message: 'If an account exists with that email, a password reset link has been dispatched.',
    };

    if (!user) {
      return genericResponse;
    }

    const rawToken = this.generateRandomToken();
    const tokenHash = this.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        await this.prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash,
            expiresAt,
          },
        });
        await this.prisma.authAuditLog.create({
          data: {
            userId: user.id,
            event: 'PASSWORD_RESET_REQUESTED',
            ipAddress,
          },
        });
      } catch (err: unknown) {
        this.handleDatabaseFailure('password reset request', err);
      }
    }

    this.memoryPasswordTokens.set(tokenHash, {
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash,
      expiresAt,
      usedAt: null,
      createdAt: new Date(),
    });

    // Not awaited: response time must not reveal whether the account exists
    void this.emailService.sendPasswordResetEmail(user.email, user.name, rawToken);

    return genericResponse;
  }

  /**
   * Reset password with token
   */
  async resetPassword(
    rawToken: string,
    newPass: string,
    confirmPass: string,
    ipAddress?: string,
  ): Promise<{ message: string }> {
    if (newPass !== confirmPass) {
      throw new BadRequestException('Passwords do not match');
    }

    const tokenHash = this.hashToken(rawToken);
    const isHealthy = await this.isDatabaseReady();

    if (isHealthy) {
      try {
        const tokenRecord = await this.prisma.passwordResetToken.findUnique({
          where: { tokenHash },
          include: { user: true },
        });

        if (!tokenRecord) {
          throw new BadRequestException('Invalid or expired password reset link');
        }

        if (tokenRecord.usedAt) {
          throw new BadRequestException('This password reset link has already been used.');
        }

        if (tokenRecord.expiresAt < new Date()) {
          throw new BadRequestException('This password reset link has expired. Please request a new one.');
        }

        const newHash = await bcrypt.hash(newPass, 12);

        // Claim the token atomically so it cannot be used twice concurrently
        const claimed = await this.prisma.passwordResetToken.updateMany({
          where: { id: tokenRecord.id, usedAt: null },
          data: { usedAt: new Date() },
        });
        if (claimed.count === 0) {
          throw new BadRequestException('This password reset link has already been used.');
        }

        // Any other outstanding reset links stop working as well
        await this.prisma.passwordResetToken.updateMany({
          where: { userId: tokenRecord.userId, usedAt: null },
          data: { usedAt: new Date() },
        });

        await this.prisma.user.update({
          where: { id: tokenRecord.userId },
          data: { passwordHash: newHash },
        });

        // Revoke all existing sessions for security
        await this.prisma.session.updateMany({
          where: { userId: tokenRecord.userId, revokedAt: null },
          data: { revokedAt: new Date() },
        });

        await this.prisma.authAuditLog.create({
          data: {
            userId: tokenRecord.userId,
            event: 'PASSWORD_RESET_SUCCESS',
            ipAddress,
          },
        });

        return { message: 'Your password has been successfully reset. Please log in with your new credentials.' };
      } catch (err: unknown) {
        if (err instanceof BadRequestException) throw err;
        this.handleDatabaseFailure('reset password', err);
      }
    }

    // In-memory fallback
    const memToken = this.memoryPasswordTokens.get(tokenHash);
    if (!memToken || memToken.usedAt || memToken.expiresAt < new Date()) {
      throw new BadRequestException('Invalid or expired password reset link');
    }

    memToken.usedAt = new Date();
    const user = this.memoryUsers.get(memToken.userId);
    if (!user) {
      throw new NotFoundException('Account not found');
    }

    user.passwordHash = await bcrypt.hash(newPass, 12);

    // Invalidate sessions
    for (const session of this.memorySessions.values()) {
      if (session.userId === user.id) {
        session.revokedAt = new Date();
      }
    }

    return { message: 'Your password has been successfully reset. Please log in with your new credentials.' };
  }

  /**
   * Change password for logged-in user
   */
  async changePassword(
    userId: string,
    currentPass: string,
    newPass: string,
    confirmPass: string,
    currentSessionId?: string,
  ): Promise<{ message: string }> {
    if (newPass !== confirmPass) {
      throw new BadRequestException('New password and confirmation do not match');
    }
    if (newPass === currentPass) {
      throw new BadRequestException('New password must be different from your current password');
    }

    const user = await this.getUserWithPasswordById(userId);
    if (!user || !user.passwordHash) {
      throw new NotFoundException('User not found');
    }

    const validCurrent = await bcrypt.compare(currentPass, user.passwordHash);
    if (!validCurrent) {
      throw new BadRequestException('Current password does not match');
    }

    const newHash = await bcrypt.hash(newPass, 12);
    const isHealthy = await this.isDatabaseReady();

    if (isHealthy) {
      try {
        await this.prisma.user.update({
          where: { id: userId },
          data: { passwordHash: newHash },
        });

        await this.prisma.authAuditLog.create({
          data: {
            userId,
            event: 'PASSWORD_CHANGED',
          },
        });

        await this.revokeUserSessions(userId, currentSessionId);
        return {
          message: 'Password updated successfully. Other devices have been signed out.',
        };
      } catch (err: unknown) {
        this.handleDatabaseFailure('change password', err);
      }
    }

    // In-memory fallback
    const memUser = this.memoryUsers.get(userId);
    if (memUser) {
      memUser.passwordHash = newHash;
    }
    await this.revokeUserSessions(userId, currentSessionId);

    return { message: 'Password updated successfully. Other devices have been signed out.' };
  }

  /**
   * Logout user by invalidating session token
   */
  async logout(rawSessionToken?: string): Promise<void> {
    if (!rawSessionToken) return;
    const tokenHash = this.hashToken(rawSessionToken);

    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        await this.prisma.session.updateMany({
          where: { tokenHash, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      } catch {
        // Ignore fallback
      }
    }

    const memSession = this.memorySessions.get(tokenHash);
    if (memSession) {
      memSession.revokedAt = new Date();
    }
  }

  /**
   * Get active sessions for a user
   */
  async getUserSessions(userId: string, currentSessionId?: string): Promise<UserSession[]> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        const sessions = await this.prisma.session.findMany({
          where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' },
        });

        return sessions.map((s) => ({
          id: s.id,
          userId: s.userId,
          userAgent: s.userAgent || undefined,
          ipAddress: s.ipAddress || undefined,
          createdAt: s.createdAt,
          expiresAt: s.expiresAt,
          isCurrent: s.id === currentSessionId,
        }));
      } catch (err: unknown) {
        this.handleDatabaseFailure('get sessions', err);
      }
    }

    // In-memory fallback
    const result: UserSession[] = [];
    for (const s of this.memorySessions.values()) {
      if (s.userId === userId && !s.revokedAt && s.expiresAt > new Date()) {
        result.push({
          id: s.id,
          userId: s.userId,
          userAgent: s.userAgent,
          ipAddress: s.ipAddress,
          createdAt: s.createdAt,
          expiresAt: s.expiresAt,
          isCurrent: s.id === currentSessionId,
        });
      }
    }
    return result;
  }

  /**
   * Revoke a specific session
   */
  async revokeSession(userId: string, sessionId: string): Promise<void> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        await this.prisma.session.updateMany({
          where: { id: sessionId, userId },
          data: { revokedAt: new Date() },
        });
      } catch (err: unknown) {
        this.handleDatabaseFailure('session revocation', err);
      }
    }

    for (const s of this.memorySessions.values()) {
      if (s.id === sessionId && s.userId === userId) {
        s.revokedAt = new Date();
      }
    }
  }

  /**
   * Fetch authenticated user by ID
   */
  async getUserById(userId: string): Promise<AuthUser | null> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        const user = await this.prisma.user.findUnique({
          where: { id: userId },
          include: {
            roles: {
              include: { role: true },
            },
            avatar: { select: { updatedAt: true } },
          },
        });

        if (user) {
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone || undefined,
            status: user.status as AccountStatus,
            emailVerified: !!user.emailVerifiedAt,
            roles: user.roles.map((r) => ({
              id: r.id,
              name: r.role.name as RoleType,
              approvalStatus: r.approvalStatus as ApprovalStatus,
              assignedAt: r.assignedAt,
            })),
            avatarVersion: user.avatar?.updatedAt.getTime().toString(),
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          };
        }
      } catch (err: unknown) {
        this.handleDatabaseFailure('getUserById', err);
      }
    }

    const memUser = this.memoryUsers.get(userId);
    if (!memUser) return null;

    return {
      id: memUser.id,
      email: memUser.email,
      name: memUser.name,
      phone: memUser.phone,
      status: memUser.status,
      emailVerified: !!memUser.emailVerifiedAt,
      roles: memUser.roles.map((r) => ({
        id: r.id,
        name: r.roleName,
        approvalStatus: r.approvalStatus,
        assignedAt: r.assignedAt,
      })),
      avatarVersion: memUser.avatar?.updatedAt.getTime().toString(),
      createdAt: memUser.createdAt,
      updatedAt: memUser.updatedAt,
    };
  }

  getAllUsers(): AdminUserListItem[] {
    return Array.from(this.memoryUsers.values()).map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone || null,
      status: u.status,
      emailVerified: !!u.emailVerifiedAt,
      roles: u.roles.map((r) => ({
        name: r.roleName,
        approvalStatus: r.approvalStatus,
      })),
      avatarVersion: u.avatar?.updatedAt.getTime().toString() ?? null,
      createdAt: u.createdAt.toISOString(),
    }));
  }

  updateUserStatusInMemory(userId: string, status: AccountStatus): boolean {
    const user = this.memoryUsers.get(userId);
    if (user) {
      user.status = status;
      return true;
    }
    return false;
  }

  updateUserRoleApprovalInMemory(userId: string, roleName: RoleType, status: ApprovalStatus): boolean {
    const user = this.memoryUsers.get(userId);
    if (user) {
      const r = user.roles.find((role) => role.roleName === roleName);
      if (r) {
        r.approvalStatus = status;
        return true;
      }
    }
    return false;
  }

  // --- Internal Query Helpers ---

  private async findUserByEmail(email: string) {
    const queryEmail = email.trim().toLowerCase();
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        return await this.prisma.user.findUnique({ where: { email: queryEmail } });
      } catch (err: unknown) {
        this.handleDatabaseFailure('user lookup', err);
      }
    }

    for (const u of this.memoryUsers.values()) {
      if (u.email.toLowerCase() === queryEmail) {
        return u;
      }
    }
    return null;
  }

  private async findUserWithRolesByEmail(email: string) {
    const queryEmail = email.trim().toLowerCase();
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        const user = await this.prisma.user.findUnique({
          where: { email: queryEmail },
          include: {
            roles: {
              include: { role: true },
            },
            avatar: { select: { updatedAt: true } },
          },
        });
        if (user) {
          return {
            ...user,
            roles: user.roles.map((r) => ({
              id: r.id,
              name: r.role.name as RoleType,
              approvalStatus: r.approvalStatus as ApprovalStatus,
              assignedAt: r.assignedAt,
            })),
          };
        }
      } catch (err: unknown) {
        this.handleDatabaseFailure('user lookup', err);
      }
    }

    for (const u of this.memoryUsers.values()) {
      if (u.email.toLowerCase() === queryEmail) {
        return {
          ...u,
          roles: u.roles.map((r) => ({
            id: r.id,
            name: r.roleName,
            approvalStatus: r.approvalStatus,
            assignedAt: r.assignedAt,
          })),
        };
      }
    }
    return null;
  }

  private async getUserWithPasswordById(userId: string) {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        return await this.prisma.user.findUnique({ where: { id: userId } });
      } catch (err: unknown) {
        this.handleDatabaseFailure('user lookup', err);
      }
    }
    return this.memoryUsers.get(userId) || null;
  }

  private sanitizeUser(user: any): AuthUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone || undefined,
      status: user.status as AccountStatus,
      emailVerified: !!user.emailVerifiedAt,
      roles: user.roles.map((r: any) => ({
        id: r.id,
        name: r.name as RoleType,
        approvalStatus: r.approvalStatus as ApprovalStatus,
        assignedAt: r.assignedAt,
      })),
      avatarVersion: user.avatar?.updatedAt
        ? new Date(user.avatar.updatedAt).getTime().toString()
        : undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  // --- Profile picture ---

  async getAvatar(userId: string): Promise<{ mimeType: string; data: Buffer } | null> {
    if (await this.isDatabaseReady()) {
      try {
        const avatar = await this.prisma.userAvatar.findUnique({ where: { userId } });
        return avatar ? { mimeType: avatar.mimeType, data: Buffer.from(avatar.data) } : null;
      } catch (err: unknown) {
        this.handleDatabaseFailure('avatar lookup', err);
      }
    }
    return this.memoryUsers.get(userId)?.avatar ?? null;
  }

  /** Saves a new picture (data URL) for the user and returns the new version */
  async setAvatar(userId: string, dataUrl: string): Promise<{ avatarVersion: string }> {
    const avatar = parseAvatarDataUrl(dataUrl);
    if (await this.isDatabaseReady()) {
      try {
        const saved = await this.prisma.userAvatar.upsert({
          where: { userId },
          create: { userId, ...avatar },
          update: avatar,
        });
        return { avatarVersion: saved.updatedAt.getTime().toString() };
      } catch (err: unknown) {
        this.handleDatabaseFailure('avatar update', err);
      }
    }
    const user = this.memoryUsers.get(userId);
    if (!user) throw new NotFoundException('User not found');
    user.avatar = { ...avatar, updatedAt: new Date() };
    return { avatarVersion: user.avatar.updatedAt.getTime().toString() };
  }

  async removeAvatar(userId: string): Promise<void> {
    if (await this.isDatabaseReady()) {
      try {
        await this.prisma.userAvatar.deleteMany({ where: { userId } });
        return;
      } catch (err: unknown) {
        this.handleDatabaseFailure('avatar removal', err);
      }
    }
    const user = this.memoryUsers.get(userId);
    if (user) delete user.avatar;
  }

  /**
   * Tells a user that an administrator approved or rejected their account type. Never awaited
   * by callers' success path: the decision is saved whether or not the email goes out.
   */
  async notifyRoleDecision(userId: string, role: RoleType, status: ApprovalStatus): Promise<void> {
    if (status !== ApprovalStatus.APPROVED && status !== ApprovalStatus.REJECTED) return;
    try {
      const user = await this.getUserById(userId);
      if (!user) return;
      await this.emailService.sendRoleStatusNotification(
        user.email,
        user.name,
        ROLE_LABELS[role] ?? role,
        status === ApprovalStatus.APPROVED ? 'Approved' : 'Not approved',
      );
    } catch (err: unknown) {
      this.logger.warn(`Could not send the approval email: ${(err as Error).message}`);
    }
  }
}

const ROLE_LABELS: Partial<Record<RoleType, string>> = {
  [RoleType.PRODUCT_OWNER]: 'Product Owner',
  [RoleType.PARTNER]: 'Commercial Partner',
  [RoleType.FREELANCER]: 'Field Technician',
  [RoleType.JOB_SEEKER]: 'Job Seeker',
  [RoleType.CUSTOMER]: 'Customer',
};
