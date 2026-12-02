import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PortalService } from '../portal.service';
import { AuthUser, RoleType } from '@rental-platform/types';
import { UpdateResumeDto } from '../dto/dashboard.dto';

@Controller('job-seeker')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.JOB_SEEKER)
export class JobSeekerDashboardController {
  constructor(private readonly portalService: PortalService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.portalService.getJobSeekerDashboard(user.id);
  }

  // There are no job listings to apply to yet
  @Get('applications')
  async getApplications() {
    return this.portalService.getJobApplications();
  }

  @Post('resume')
  @HttpCode(HttpStatus.OK)
  async updateResume(@CurrentUser() user: AuthUser, @Body() body: UpdateResumeDto) {
    return this.portalService.updateResumeProfile(user.id, body);
  }
}
