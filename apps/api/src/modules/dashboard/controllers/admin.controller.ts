import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { DashboardService } from '../dashboard.service';
import {
  RoleType,
  AccountStatus,
  ApprovalStatus,
  AuthUser,
} from '@rental-platform/types';

const ALL_ADMIN_ROLES = [
  RoleType.SUPER_ADMIN,
  RoleType.ADMIN,
  RoleType.OPERATIONS,
  RoleType.CATALOGUE_MANAGER,
  RoleType.FINANCE,
  RoleType.HR,
  RoleType.CUSTOMER_SUPPORT,
];

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(...ALL_ADMIN_ROLES)
export class AdminDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.dashboardService.getAdminDashboard();
  }

  @Get('users')
  async getUsers(
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('status') status?: string,
  ) {
    return this.dashboardService.getAllUsers(search, role, status);
  }

  @Patch('users/:id/status')
  async updateUserStatus(
    @Param('id') userId: string,
    @Body('status') status: AccountStatus,
    @CurrentUser() adminUser: AuthUser,
  ) {
    return this.dashboardService.updateUserStatus(userId, status, adminUser.email);
  }

  @Patch('users/:id/roles/:role/approval')
  async approveOrRejectRole(
    @Param('id') userId: string,
    @Param('role') role: RoleType,
    @Body('approvalStatus') approvalStatus: ApprovalStatus,
    @CurrentUser() adminUser: AuthUser,
  ) {
    return this.dashboardService.approveOrRejectUserRole(
      userId,
      role,
      approvalStatus,
      adminUser.email,
    );
  }

  @Get('products')
  async getProducts() {
    return this.dashboardService.getOwnerProducts();
  }

  @Patch('products/:id/approval')
  async approveProduct(
    @Param('id') productId: string,
    @Body('approved') approved: boolean,
    @Body('reason') reason: string,
    @CurrentUser() adminUser: AuthUser,
  ) {
    return this.dashboardService.approveProductListing(
      productId,
      approved,
      reason,
      adminUser.email,
    );
  }

  @Get('rentals')
  async getRentals() {
    return this.dashboardService.getCustomerRentals();
  }

  @Get('referrals')
  async getReferrals() {
    return this.dashboardService.getPartnerReferrals();
  }

  @Get('tasks')
  async getTasks() {
    return this.dashboardService.getTechnicianTasks();
  }

  @Get('audit-logs')
  async getAuditLogs() {
    return this.dashboardService.getAllAuditLogs();
  }
}
