import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { DashboardService } from '../dashboard.service';
import { AuthUser } from '@rental-platform/types';
import { AddAddressDto, ReportIssueDto, RequestExtensionDto } from '../dto/dashboard.dto';

@Controller('customer')
@UseGuards(AuthGuard)
export class CustomerDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.dashboardService.getCustomerDashboard(user.id);
  }

  @Get('rentals')
  async getRentals(@Query('status') status?: string) {
    return this.dashboardService.getCustomerRentals(status);
  }

  @Get('addresses')
  async getAddresses(@CurrentUser() user: AuthUser) {
    return this.dashboardService.getCustomerAddresses(user.id);
  }

  @Post('addresses')
  @HttpCode(HttpStatus.CREATED)
  async addAddress(@CurrentUser() user: AuthUser, @Body() body: AddAddressDto) {
    return this.dashboardService.addCustomerAddress(user.id, body);
  }

  @Post('rentals/:id/extension')
  @HttpCode(HttpStatus.OK)
  async requestExtension(
    @Param('id') rentalId: string,
    @Body() body: RequestExtensionDto,
  ) {
    return this.dashboardService.requestRentalExtension(rentalId, body.days);
  }

  @Post('rentals/:id/issue')
  @HttpCode(HttpStatus.OK)
  async reportIssue(
    @Param('id') rentalId: string,
    @Body() body: ReportIssueDto,
  ) {
    return this.dashboardService.reportRentalIssue(rentalId, body.issue);
  }
}
