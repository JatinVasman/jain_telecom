import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('port', 4000);
  const apiPrefix = configService.get<string>('apiPrefix', 'api/v1');
  const corsOrigins = configService.get<string[]>('cors.origins', ['http://localhost:3000']);

  // Resolve real client IPs behind the web proxy / load balancer (rate limiting, audit log)
  app.set('trust proxy', configService.get('trustProxy', 'loopback'));

  // Security headers via Helmet
  app.use(helmet());

  // Parse HTTP Cookies
  app.use(cookieParser());

  // CORS configuration
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-request-id', 'x-api-version'],
  });

  // Global prefix with explicit exclusions for root and health routes
  app.setGlobalPrefix(apiPrefix, {
    exclude: ['health', 'api/v1/health', ''],
  });

  // Global pipes & filters
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  app.enableShutdownHooks();
  await app.listen(port);
  logger.log(`Server listening on http://localhost:${port}`);
  logger.log(`Health check ready at http://localhost:${port}/health`);
  logger.log(`API prefix configured at http://localhost:${port}/${apiPrefix}`);
}

void bootstrap();
