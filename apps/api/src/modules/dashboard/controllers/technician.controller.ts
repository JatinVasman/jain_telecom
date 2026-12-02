import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { PortalService } from '../portal.service';
import { AuthUser, RoleType } from '@rental-platform/types';
import { UpdateTaskStatusDto, UploadTaskProofDto } from '../dto/dashboard.dto';

@Controller('technician')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.FREELANCER)
export class TechnicianDashboardController {
  constructor(private readonly portalService: PortalService) {}

  @Get('dashboard')
  async getDashboard(@CurrentUser() user: AuthUser) {
    return this.portalService.getTechnicianDashboard(user.id);
  }

  @Get('tasks')
  async getTasks(@CurrentUser() user: AuthUser) {
    return this.portalService.getTechnicianTasks(user.id);
  }

  @Patch('tasks/:id/status')
  async updateStatus(
    @Param('id') taskId: string,
    @Body() body: UpdateTaskStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.portalService.updateTechnicianTaskStatus(user.id, taskId, body);
  }

  @Post('tasks/:id/images')
  @HttpCode(HttpStatus.OK)
  async uploadProof(
    @Param('id') taskId: string,
    @Body() body: UploadTaskProofDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.portalService.uploadTaskProof(user.id, taskId, body.type, body.imageUrl);
  }
}
