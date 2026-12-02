import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PortalService } from '../portal.service';
import { AuthUser, RoleType } from '@rental-platform/types';
import { AddOwnerProductDto, UpdateOwnerProductStatusDto } from '../dto/dashboard.dto';

@Controller('owner')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.PRODUCT_OWNER)
export class OwnerDashboardController {
  constructor(private readonly portalService: PortalService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.portalService.getOwnerDashboard(user.id);
  }

  @Get('products')
  async getProducts(@CurrentUser() user: AuthUser) {
    return this.portalService.getOwnerProducts(user.id);
  }

  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  async addProduct(@CurrentUser() user: AuthUser, @Body() body: AddOwnerProductDto) {
    return this.portalService.addOwnerProduct(user.id, body);
  }

  @Patch('products/:id/status')
  async updateProductStatus(
    @Param('id') productId: string,
    @Body() body: UpdateOwnerProductStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.portalService.updateOwnerProductStatus(user.id, productId, body.status);
  }

  // Rental requests and earnings come from customer bookings, which do not exist yet
  @Get('rental-requests')
  async getRentalRequests() {
    return this.portalService.getOwnerRentalRequests();
  }

  @Patch('rental-requests/:id/status')
  async updateRentalRequestStatus() {
    return this.portalService.rentalRequestNotFound();
  }

  @Get('earnings')
  async getEarnings() {
    return this.portalService.getOwnerEarnings();
  }
}
