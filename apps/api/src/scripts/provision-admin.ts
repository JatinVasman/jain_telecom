#!/usr/bin/env node
/**
 * Administrator Provisioning Script — Jain Solutions Rental Marketplace
 *
 * Usage:
 *   npx ts-node src/scripts/provision-admin.ts <email> <password> <name> [ROLE] [phone]
 *
 * Example:
 *   npx ts-node src/scripts/provision-admin.ts ops@example.com "<strong-password>" "Operations Lead" OPERATIONS
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { PrismaService } from '../database/prisma.service';
import { AuthService } from '../modules/auth/auth.service';
import { RoleType } from '@rental-platform/types';

async function main() {
  const args = process.argv.slice(2);
  const email = args[0] || process.env.ADMIN_EMAIL;
  const password = args[1] || process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 12) {
    console.error(
      'Provide an email and a password of at least 12 characters (arguments or ADMIN_EMAIL / ADMIN_PASSWORD).',
    );
    process.exit(1);
  }

  const name = args[2] || process.env.ADMIN_NAME || 'Platform Super Administrator';
  const roleArg = (args[3] || process.env.ADMIN_ROLE || 'SUPER_ADMIN') as RoleType;
  const phone = args[4] || process.env.ADMIN_PHONE;

  console.log(`\n======================================================`);
  console.log(` JAIN SOLUTIONS — SECURE ADMIN PROVISIONING UTILITY   `);
  console.log(`======================================================\n`);
  console.log(`Target Email : ${email}`);
  console.log(`Target Name  : ${name}`);
  console.log(`Target Role  : ${roleArg}`);

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    if (!(await app.get(PrismaService).isHealthy())) {
      throw new Error('The database is not reachable. Check DATABASE_URL and try again.');
    }
    const authService = app.get(AuthService);
    const result = await authService.provisionAdminUser({
      email,
      name,
      password,
      role: roleArg,
      phone,
    });

    console.log(`\n✓ SUCCESS: Administrator account provisioned.`);
    console.log(`  User ID : ${result.id}`);
    console.log(`  Email   : ${result.email}`);
    console.log(`  Role    : ${result.role}`);
    console.log(`\nNote: You can now sign in at /admin/login\n`);
    await app.close();
    process.exit(0);
  } catch (error: any) {
    console.error(`\n✗ FAILED to provision administrator:`, error.message);
    await app.close();
    process.exit(1);
  }
}

main();
