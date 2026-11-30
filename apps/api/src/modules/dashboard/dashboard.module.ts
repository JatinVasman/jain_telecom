import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { AuthModule } from '../auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { DashboardService } from './dashboard.service';
import { AdminDashboardController } from './controllers/admin.controller';

@Module({
  imports: [DatabaseModule, AuthModule, ConfigModule],
  // The customer, owner, partner, technician and job-seeker controllers are not registered: they
  // keep submissions in memory, so a restart would lose them. Add them once they use the database.
  controllers: [AdminDashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
