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
import { DashboardService } from '../dashboard.service';
import { AuthUser, RoleType } from '@rental-platform/types';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { SubmitReferralDto } from '../dto/dashboard.dto';

@Controller('partner')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.PARTNER)
export class PartnerDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.dashboardService.getPartnerDashboard(user.id);
  }

  @Get('referrals')
  async getReferrals(@CurrentUser() user: AuthUser) {
    return this.dashboardService.getPartnerReferrals(user.id);
  }

  @Post('referrals')
  @HttpCode(HttpStatus.CREATED)
  async submitReferral(@CurrentUser() user: AuthUser, @Body() body: SubmitReferralDto) {
    return this.dashboardService.submitPartnerReferral(body, user.id);
  }
}
