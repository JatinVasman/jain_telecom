import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
  ServiceUnavailableException,
  Optional,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { ADMIN_ROLES, AuthService } from '../auth/auth.service';
import {
  AccountStatus,
  ApprovalStatus,
  AuthUser,
  RoleType,
  AdminDashboardOverview,
  AdminUserListItem,
  AdminAuditLogItem,
} from '@rental-platform/types';

/** Administrator account management, the overview figures and the activity log */
@Injectable()
export class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  // Development fallback for the activity log when PostgreSQL is not running
  private auditLogs: AdminAuditLogItem[] = [];

  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly authService?: AuthService,
  ) {}

  private get isProduction(): boolean {
    return process.env.NODE_ENV === 'production';
  }

  /** The in-memory fallback must never stand in for the database in production */
  private async isDatabaseReady(): Promise<boolean> {
    const healthy = await this.prisma.isHealthy();
    if (!healthy && this.isProduction) this.failUnavailable();
    return healthy;
  }

  private failUnavailable(): never {
    throw new ServiceUnavailableException(
      'The service is temporarily unavailable. Please try again shortly.',
    );
  }

  // ===========================================================================
  // SUPER ADMIN DASHBOARD METHODS
  // ===========================================================================

  async getAdminDashboard(): Promise<AdminDashboardOverview> {
    const users = await this.getAllUsers();
    let customers = 0;
    let owners = 0;
    let partners = 0;
    let techs = 0;
    let seekers = 0;
    let admins = 0;
    let pendingRoleApprovals = 0;

    for (const u of users) {
      for (const r of u.roles) {
        if (r.approvalStatus === ApprovalStatus.PENDING_REVIEW) {
          pendingRoleApprovals += 1;
        }
        if (r.name === RoleType.CUSTOMER) customers++;
        else if (r.name === RoleType.PRODUCT_OWNER) owners++;
        else if (r.name === RoleType.PARTNER) partners++;
        else if (r.name === RoleType.FREELANCER) techs++;
        else if (r.name === RoleType.JOB_SEEKER) seekers++;
        else if (
          [
            RoleType.SUPER_ADMIN,
            RoleType.ADMIN,
            RoleType.OPERATIONS,
            RoleType.CATALOGUE_MANAGER,
            RoleType.FINANCE,
            RoleType.HR,
            RoleType.CUSTOMER_SUPPORT,
          ].includes(r.name)
        ) {
          admins++;
        }
      }
    }

    const pendingProductApprovals = (await this.prisma.isHealthy())
      ? await this.prisma.productListing.count({ where: { status: 'PENDING_APPROVAL' } })
      : 0;

    return {
      totalUsers: users.length,
      totalCustomers: customers,
      totalProductOwners: owners,
      totalPartners: partners,
      totalTechnicians: techs,
      totalJobSeekers: seekers,
      totalAdministrators: admins,
      pendingRoleApprovals,
      pendingProductApprovals,
      // No checkout exists yet, so there are no rentals to count
      activeRentalsCount: 0,
      totalPlatformVolume: 0,
      systemHealth: 'OPERATIONAL',
    };
  }

  async getAllUsers(search?: string, role?: string, status?: string): Promise<AdminUserListItem[]> {
    const isHealthy = await this.isDatabaseReady();
    let userList: AdminUserListItem[] = [];

    if (isHealthy) {
      try {
        const dbUsers = await this.prisma.user.findMany({
          include: {
            roles: {
              include: { role: true },
            },
            avatar: { select: { updatedAt: true } },
          },
          orderBy: { createdAt: 'desc' },
        });

        userList = dbUsers.map((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          phone: u.phone,
          status: u.status as AccountStatus,
          emailVerified: !!u.emailVerifiedAt,
          roles: u.roles.map((r) => ({
            name: r.role.name as RoleType,
            approvalStatus: r.approvalStatus as ApprovalStatus,
          })),
          avatarVersion: u.avatar?.updatedAt.getTime().toString() ?? null,
          createdAt: u.createdAt.toISOString(),
        }));
      } catch (err: unknown) {
        this.logger.warn(`Prisma getAllUsers fallback: ${(err as Error).message}`);
        if (this.isProduction) this.failUnavailable();
      }
    }

    if (userList.length === 0 && this.authService && !this.isProduction) {
      userList = this.authService.getAllUsers();
    }

    if (userList.length === 0 && !this.isProduction) {
      userList = [
        {
          id: 'usr-admin-1',
          name: 'Platform Administrator',
          email: 'admin@jaintelecom.com',
          phone: '+91 99999 00000',
          status: AccountStatus.ACTIVE,
          emailVerified: true,
          roles: [{ name: RoleType.SUPER_ADMIN, approvalStatus: ApprovalStatus.APPROVED }],
          createdAt: new Date().toISOString(),
        },
      ];
    }

    // Apply filtering
    return userList.filter((u) => {
      if (search) {
        const q = search.toLowerCase();
        const matches = u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (role) {
        const hasRole = u.roles.some((r: any) => r.name === role);
        if (!hasRole) return false;
      }
      if (status) {
        if (u.status !== status) return false;
      }
      return true;
    });
  }

  /**
   * Guards against privilege escalation: only a Super Administrator may touch administrator
   * accounts or administrative roles, and nobody may change their own access.
   */
  async assertCanManageUser(actor: AuthUser, userId: string, role?: RoleType): Promise<void> {
    if (actor.id === userId) {
      throw new ForbiddenException('You cannot change your own account access.');
    }

    const target = await this.authService?.getUserById(userId);
    if (!target) throw new NotFoundException('User not found');
    if (role && !target.roles.some((r) => r.name === role)) {
      throw new NotFoundException('This user does not have the requested role');
    }

    const isSuperAdmin = actor.roles.some(
      (r) => r.name === RoleType.SUPER_ADMIN && r.approvalStatus === ApprovalStatus.APPROVED,
    );
    const touchesAdmin =
      (role && ADMIN_ROLES.includes(role)) || target.roles.some((r) => ADMIN_ROLES.includes(r.name));
    if (touchesAdmin && !isSuperAdmin) {
      throw new ForbiddenException('Only a Super Administrator can manage administrator accounts.');
    }
  }

  /** Administrative actions are kept in the audit table when a database is available */
  private async recordAudit(
    event: string,
    userEmail: string | undefined,
    metadata: Record<string, string | boolean | undefined>,
  ): Promise<void> {
    if (await this.prisma.isHealthy()) {
      try {
        await this.prisma.authAuditLog.create({
          data: { event, metadata: { ...metadata, performedBy: userEmail } },
        });
        return;
      } catch (err: unknown) {
        this.logger.error(`Failed to persist audit event ${event}: ${(err as Error).message}`);
      }
    }
    this.auditLogs.unshift({
      id: `log-${randomUUID()}`,
      userEmail,
      event,
      metadata,
      createdAt: new Date().toISOString(),
    });
  }

  async updateUserStatus(userId: string, status: AccountStatus, adminUserEmail: string): Promise<boolean> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        await this.prisma.user.update({
          where: { id: userId },
          data: { status },
        });
      } catch (err: unknown) {
        // Reporting success for a suspension that did not happen would be dangerous
        this.logger.error(`Failed to update user status: ${(err as Error).message}`);
        throw new NotFoundException('The account could not be updated.');
      }
    }

    if (this.authService) {
      this.authService.updateUserStatusInMemory(userId, status);
    }

    await this.recordAudit('USER_STATUS_CHANGE', adminUserEmail, { targetUserId: userId, newStatus: status });

    return true;
  }

  async approveOrRejectUserRole(
    userId: string,
    roleName: RoleType,
    approvalStatus: ApprovalStatus,
    adminEmail: string,
  ): Promise<boolean> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        const role = await this.prisma.role.findUnique({ where: { name: roleName as any } });
        if (!role && this.isProduction) throw new NotFoundException('Role not found');
        if (role) {
          await this.prisma.userRole.update({
            where: {
              userId_roleId: {
                userId,
                roleId: role.id,
              },
            },
            data: {
              approvalStatus,
              approvedAt: approvalStatus === ApprovalStatus.APPROVED ? new Date() : null,
              approvedBy: adminEmail,
            },
          });
        }
      } catch (err: unknown) {
        this.logger.error(`Failed to update role approval: ${(err as Error).message}`);
        throw new NotFoundException('The role could not be updated.');
      }
    }

    if (this.authService) {
      this.authService.updateUserRoleApprovalInMemory(userId, roleName, approvalStatus);
    }

    await this.recordAudit('ROLE_APPROVAL_CHANGED', adminEmail, { targetUserId: userId, roleName, approvalStatus });

    // The user learns the outcome by email; a mail failure never undoes the decision
    void this.authService?.notifyRoleDecision(userId, roleName, approvalStatus);

    return true;
  }

  async getAllAuditLogs(): Promise<AdminAuditLogItem[]> {
    const isHealthy = await this.isDatabaseReady();
    if (isHealthy) {
      try {
        const dbLogs = await this.prisma.authAuditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 50,
          include: { user: true },
        });

        if (dbLogs.length > 0) {
          return dbLogs.map((l) => ({
            id: l.id,
            userId: l.userId,
            userEmail: l.user?.email,
            event: l.event,
            ipAddress: l.ipAddress,
            userAgent: l.userAgent,
            metadata: l.metadata as any,
            createdAt: l.createdAt.toISOString(),
          }));
        }
      } catch {
        if (this.isProduction) this.failUnavailable();
      }
    }
    return this.auditLogs;
  }
}
