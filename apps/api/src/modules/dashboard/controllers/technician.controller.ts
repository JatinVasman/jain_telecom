import {
  Controller,
  Get,
  Patch,
  Post,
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
import { RoleType, TechnicianTaskStatus } from '@rental-platform/types';

@Controller('technician')
@UseGuards(AuthGuard, RolesGuard)
@Roles(RoleType.FREELANCER)
export class TechnicianDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.dashboardService.getTechnicianDashboard();
  }

  @Get('tasks')
  async getTasks() {
    return this.dashboardService.getTechnicianTasks();
  }

  @Patch('tasks/:id/status')
  async updateStatus(
    @Param('id') taskId: string,
    @Body()
    body: {
      status: TechnicianTaskStatus;
      serviceNotes?: string;
      damageReported?: boolean;
      damageNotes?: string;
    },
  ) {
    return this.dashboardService.updateTechnicianTaskStatus(
      taskId,
      body.status,
      body.serviceNotes,
      body.damageReported,
      body.damageNotes,
    );
  }

  @Post('tasks/:id/images')
  @HttpCode(HttpStatus.OK)
  async uploadProof(
    @Param('id') taskId: string,
    @Body() body: { type: 'before' | 'after'; imageUrl: string },
  ) {
    return this.dashboardService.uploadTaskProof(taskId, body.type, body.imageUrl);
  }
}
