import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PortalService } from '../portal.service';
import { AuthUser, RoleType } from '@rental-platform/types';
import {
  CreateTaskDto,
  ReviewListingDto,
  UpdateReferralDto,
  UpdateTaskDto,
} from '../dto/dashboard.dto';

const ALL_ADMIN_ROLES = [
  RoleType.SUPER_ADMIN,
  RoleType.ADMIN,
  RoleType.OPERATIONS,
  RoleType.CATALOGUE_MANAGER,
  RoleType.FINANCE,
  RoleType.HR,
  RoleType.CUSTOMER_SUPPORT,
];
const MANAGERS = [RoleType.SUPER_ADMIN, RoleType.ADMIN, RoleType.OPERATIONS];

/**
 * Administrator tools for what the five user portals submit. Every admin role can look;
 * changes need the role that owns that area.
 */
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(...ALL_ADMIN_ROLES)
export class AdminPortalController {
  constructor(private readonly portalService: PortalService) {}

  @Get('portal-summary')
  getSummary() {
    return this.portalService.getAdminSummary();
  }

  @Get('listings')
  getListings() {
    return this.portalService.listAllListings();
  }

  @Patch('listings/:id/review')
  @Roles(...MANAGERS, RoleType.CATALOGUE_MANAGER)
  reviewListing(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ReviewListingDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.portalService.reviewListing(id, body.approved, body.reason, admin.email);
  }

  @Get('referrals')
  getReferrals() {
    return this.portalService.listAllReferrals();
  }

  @Patch('referrals/:id')
  @Roles(...MANAGERS, RoleType.FINANCE)
  updateReferral(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateReferralDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.portalService.updateReferral(id, body, admin.email);
  }

  @Get('tasks')
  getTasks() {
    return this.portalService.listAllTasks();
  }

  @Get('technicians')
  getTechnicians() {
    return this.portalService.listTechnicians();
  }

  @Post('tasks')
  @HttpCode(HttpStatus.CREATED)
  @Roles(...MANAGERS)
  createTask(@Body() body: CreateTaskDto, @CurrentUser() admin: AuthUser) {
    return this.portalService.createTask(body, admin.email);
  }

  @Patch('tasks/:id')
  @Roles(...MANAGERS)
  updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: UpdateTaskDto,
    @CurrentUser() admin: AuthUser,
  ) {
    return this.portalService.updateTask(id, body, admin.email);
  }

  @Get('job-seekers')
  getJobSeekers() {
    return this.portalService.listJobSeekers();
  }
}
