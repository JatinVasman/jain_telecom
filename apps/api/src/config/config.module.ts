import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { join } from 'path';
import configuration from './configuration';

// The documented .env lives at the repository root, while this app runs from apps/api
const ROOT_ENV = join(__dirname, '../../../../.env');

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env.local', '.env', ROOT_ENV],
    }),
  ],
})
export class AppConfigModule {}
