import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  ParseEnumPipe,
  ParseUUIDPipe,
  UseGuards,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from '../../auth/auth.service';
import { sendAvatar } from '../../auth/send-avatar';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { DashboardService } from '../dashboard.service';
import { AuthUser, RoleType } from '@rental-platform/types';
import { UpdateRoleApprovalDto, UpdateUserStatusDto } from '../dto/dashboard.dto';

const ALL_ADMIN_ROLES = [
  RoleType.SUPER_ADMIN,
  RoleType.ADMIN,
  RoleType.OPERATIONS,
  RoleType.CATALOGUE_MANAGER,
  RoleType.FINANCE,
  RoleType.HR,
  RoleType.CUSTOMER_SUPPORT,
];

// Every admin role can view the console, but account changes need a managing role
const USER_MANAGER_ROLES = [RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.OPERATIONS];

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(...ALL_ADMIN_ROLES)
export class AdminDashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly authService: AuthService,
  ) {}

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

  @Get('users/:id/avatar')
  async getUserAvatar(@Param('id', ParseUUIDPipe) userId: string, @Res() response: Response) {
    const avatar = await this.authService.getAvatar(userId);
    if (!avatar) throw new NotFoundException('No profile picture');
    sendAvatar(response, avatar);
  }

  @Patch('users/:id/status')
  @Roles(...USER_MANAGER_ROLES)
  async updateUserStatus(
    @Param('id') userId: string,
    @Body() body: UpdateUserStatusDto,
    @CurrentUser() adminUser: AuthUser,
  ) {
    await this.dashboardService.assertCanManageUser(adminUser, userId);
    return this.dashboardService.updateUserStatus(userId, body.status, adminUser.email);
  }

  @Patch('users/:id/roles/:role/approval')
  @Roles(...USER_MANAGER_ROLES)
  async approveOrRejectRole(
    @Param('id') userId: string,
    @Param('role', new ParseEnumPipe(RoleType)) role: RoleType,
    @Body() body: UpdateRoleApprovalDto,
    @CurrentUser() adminUser: AuthUser,
  ) {
    await this.dashboardService.assertCanManageUser(adminUser, userId, role);
    return this.dashboardService.approveOrRejectUserRole(
      userId,
      role,
      body.approvalStatus,
      adminUser.email,
    );
  }

  @Get('audit-logs')
  async getAuditLogs() {
    return this.dashboardService.getAllAuditLogs();
  }
}
