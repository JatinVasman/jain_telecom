import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PortalService } from '../portal.service';
import { AuthUser } from '@rental-platform/types';
import { AddAddressDto } from '../dto/dashboard.dto';

@Controller('customer')
@UseGuards(AuthGuard)
export class CustomerDashboardController {
  constructor(private readonly portalService: PortalService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.portalService.getCustomerDashboard(user.id);
  }

  @Get('rentals')
  async getRentals() {
    return this.portalService.getCustomerRentals();
  }

  @Get('addresses')
  async getAddresses(@CurrentUser() user: AuthUser) {
    return this.portalService.getCustomerAddresses(user.id);
  }

  @Post('addresses')
  @HttpCode(HttpStatus.CREATED)
  async addAddress(@CurrentUser() user: AuthUser, @Body() body: AddAddressDto) {
    return this.portalService.addCustomerAddress(user.id, body);
  }

  // There is no checkout yet, so no customer has a rental to extend or report on
  @Post('rentals/:id/extension')
  @HttpCode(HttpStatus.OK)
  async requestExtension() {
    return this.portalService.rentalNotFound();
  }

  @Post('rentals/:id/issue')
  @HttpCode(HttpStatus.OK)
  async reportIssue() {
    return this.portalService.rentalNotFound();
  }
}
