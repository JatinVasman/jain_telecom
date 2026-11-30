import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const HEALTHY_TTL_MS = 3_000;
const UNHEALTHY_TTL_MS = 10_000;

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private lastHealth: { healthy: boolean; checkedAt: number } | null = null;
  private pendingCheck: Promise<boolean> | null = null;

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Database connected successfully (PostgreSQL)');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `Database connection could not be established: ${message}. If running locally, start PostgreSQL via: docker compose -f infrastructure/docker-compose.yml up -d`,
      );
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database connection disconnected');
  }

  /**
   * Connectivity check, cached because a single request consults it several times. Once the
   * database is known to be down, callers get an immediate answer while a re-check runs in the
   * background: a refused connection can take seconds to fail.
   */
  async isHealthy(): Promise<boolean> {
    const last = this.lastHealth;
    const ttl = last?.healthy ? HEALTHY_TTL_MS : UNHEALTHY_TTL_MS;
    if (last && Date.now() - last.checkedAt < ttl) return last.healthy;

    const check = (this.pendingCheck ??= this.checkHealth());
    return last && !last.healthy ? false : check;
  }

  private async checkHealth(): Promise<boolean> {
    let healthy = false;
    try {
      await this.$queryRaw`SELECT 1`;
      healthy = true;
    } catch {
      // Reported as unhealthy
    }
    this.lastHealth = { healthy, checkedAt: Date.now() };
    this.pendingCheck = null;
    return healthy;
  }
}
