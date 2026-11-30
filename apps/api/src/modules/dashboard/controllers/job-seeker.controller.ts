import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { DashboardService } from '../dashboard.service';
import { RoleType, AuthUser } from '@rental-platform/types';
import { UpdateResumeDto } from '../dto/dashboard.dto';

@Controller('job-seeker')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.JOB_SEEKER)
export class JobSeekerDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.dashboardService.getJobSeekerDashboard(user.id);
  }

  @Get('applications')
  async getApplications() {
    return this.dashboardService.getJobApplications();
  }

  @Post('resume')
  @HttpCode(HttpStatus.OK)
  async updateResume(
    @CurrentUser() user: AuthUser,
    @Body() body: UpdateResumeDto,
  ) {
    return this.dashboardService.updateResumeProfile(user.id, body);
  }
}
