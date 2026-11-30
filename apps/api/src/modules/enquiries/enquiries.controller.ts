import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { RoleType } from '@rental-platform/types';
import { RateLimit } from '../../common/rate-limit/rate-limit';
import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateEnquiryDto, UpdateEnquiryStatusDto } from './dto/create-enquiry.dto';
import { EnquiriesService } from './enquiries.service';

@Controller('enquiries')
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Post()
  @RateLimit(10, 10 * 60)
  create(@Body() dto: CreateEnquiryDto) {
    return this.enquiriesService.create(dto);
  }
}

@Controller('admin/enquiries')
@UseGuards(AuthGuard, RolesGuard)
@Roles(
  RoleType.SUPER_ADMIN,
  RoleType.ADMIN,
  RoleType.OPERATIONS,
  RoleType.HR,
  RoleType.CUSTOMER_SUPPORT,
)
export class AdminEnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Get()
  findAll() {
    return this.enquiriesService.findAll();
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateEnquiryStatusDto) {
    return this.enquiriesService.updateStatus(id, dto.status);
  }
}
