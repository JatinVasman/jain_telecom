/**
 * Sends one message with the configured email settings.
 *
 * Usage: pnpm --filter @rental-platform/api email:test you@example.com
 */
import { NestFactory } from '@nestjs/core';
import { AppConfigModule } from '../config/config.module';
import { EmailService } from '../modules/auth/email.service';
import { Module } from '@nestjs/common';

@Module({ imports: [AppConfigModule], providers: [EmailService] })
class EmailTestModule {}

async function main() {
  const to = process.argv[2];
  if (!to) {
    console.error('Provide the address to send the test message to.');
    process.exit(1);
  }
  const app = await NestFactory.createApplicationContext(EmailTestModule, {
    logger: ['log', 'warn', 'error'],
  });
  const sent = await app.get(EmailService).sendTestEmail(to);
  await app.close();
  process.exit(sent ? 0 : 1);
}

void main();
