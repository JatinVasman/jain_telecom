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
import { AuthUser, RoleType } from '@rental-platform/types';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import {
  AddOwnerProductDto,
  UpdateOwnerProductStatusDto,
  UpdateRentalRequestDto,
} from '../dto/dashboard.dto';

@Controller('owner')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.PRODUCT_OWNER)
export class OwnerDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.dashboardService.getOwnerDashboard(user.id);
  }

  @Get('products')
  async getProducts(@CurrentUser() user: AuthUser) {
    return this.dashboardService.getOwnerProducts(user.id);
  }

  @Post('products')
  @HttpCode(HttpStatus.CREATED)
  async addProduct(@CurrentUser() user: AuthUser, @Body() body: AddOwnerProductDto) {
    return this.dashboardService.addOwnerProduct(body, user.id);
  }

  @Patch('products/:id/status')
  async updateProductStatus(
    @Param('id') productId: string,
    @Body() body: UpdateOwnerProductStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.dashboardService.updateOwnerProductStatus(productId, body.status, user.id);
  }

  @Get('rental-requests')
  async getRentalRequests() {
    return this.dashboardService.getOwnerRentalRequests();
  }

  @Patch('rental-requests/:id/status')
  async updateRentalRequestStatus(
    @Param('id') requestId: string,
    @Body() body: UpdateRentalRequestDto,
  ) {
    return this.dashboardService.updateRentalRequestStatus(requestId, body.status);
  }

  @Get('earnings')
  async getEarnings() {
    return this.dashboardService.getOwnerEarnings();
  }
}
