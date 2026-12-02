import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { DashboardService } from './dashboard.service';
import { CustomerDashboardController } from './controllers/customer.controller';
import { OwnerDashboardController } from './controllers/owner.controller';
import { PartnerDashboardController } from './controllers/partner.controller';
import { TechnicianDashboardController } from './controllers/technician.controller';
import { JobSeekerDashboardController } from './controllers/job-seeker.controller';
import { AdminDashboardController } from './controllers/admin.controller';
import { AdminPortalController } from './controllers/admin-portal.controller';
import { PortalService } from './portal.service';

@Module({
  imports: [DatabaseModule, AuthModule, ConfigModule],
  // Portal data is stored in PostgreSQL through PortalService
  controllers: [
    CustomerDashboardController,
    OwnerDashboardController,
    PartnerDashboardController,
    TechnicianDashboardController,
    JobSeekerDashboardController,
    AdminDashboardController,
    AdminPortalController,
  ],
  providers: [DashboardService, PortalService],
  exports: [DashboardService],
})
export class DashboardModule {}
