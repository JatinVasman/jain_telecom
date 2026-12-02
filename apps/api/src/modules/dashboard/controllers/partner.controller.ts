import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PortalService } from '../portal.service';
import { AuthUser, RoleType } from '@rental-platform/types';
import { SubmitReferralDto } from '../dto/dashboard.dto';

@Controller('partner')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.PARTNER)
export class PartnerDashboardController {
  constructor(private readonly portalService: PortalService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.portalService.getPartnerDashboard(user.id);
  }

  @Get('referrals')
  async getReferrals(@CurrentUser() user: AuthUser) {
    return this.portalService.getPartnerReferrals(user.id);
  }

  @Post('referrals')
  @HttpCode(HttpStatus.CREATED)
  async submitReferral(@CurrentUser() user: AuthUser, @Body() body: SubmitReferralDto) {
    return this.portalService.submitPartnerReferral(user.id, body);
  }
}
