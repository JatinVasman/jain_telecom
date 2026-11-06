import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { DashboardService } from '../dashboard.service';
import { RoleType, ProductListingStatus } from '@rental-platform/types';

@Controller('owner')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.PRODUCT_OWNER)
export class OwnerDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.dashboardService.getOwnerDashboard();
  }

  @Get('products')
  async getProducts() {
    return this.dashboardService.getOwnerProducts();
  }

  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  async addProduct(@Body() body: any) {
    return this.dashboardService.addOwnerProduct(body);
  }

  @Patch('products/:id/status')
  async updateProductStatus(
    @Param('id') productId: string,
    @Body('status') status: ProductListingStatus,
  ) {
    return this.dashboardService.updateOwnerProductStatus(productId, status);
  }

  @Get('rental-requests')
  async getRentalRequests() {
    return this.dashboardService.getOwnerRentalRequests();
  }

  @Patch('rental-requests/:id/status')
  async updateRentalRequestStatus(
    @Param('id') requestId: string,
    @Body('status') status: 'ACCEPTED' | 'REJECTED',
  ) {
    return this.dashboardService.updateRentalRequestStatus(requestId, status);
  }

  @Get('earnings')
  async getEarnings() {
    return this.dashboardService.getOwnerEarnings();
  }
}
