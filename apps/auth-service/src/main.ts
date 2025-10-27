import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import helmet from 'helmet';
import * as compression from 'compression';
import { getCorsOptions } from './config/cookie-options';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security middlewares
  app.use(helmet());
  app.use(compression());
  app.use(cookieParser());

  // Global pipes
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // CORS - Dynamic based on environment
  const isDevelopment = process.env.NODE_ENV !== 'production';
  app.enableCors(getCorsOptions(isDevelopment));

  // Global prefix
  app.setGlobalPrefix('api/v1');

  await app.listen(process.env.PORT || 3001, '127.0.0.1'); // Explicitly bind to IPv4 loopback for consistent localhost resolution
  console.log(`Auth Service is running on: http://localhost:${process.env.PORT || 3001}`); // Updated log message for clarity
}

bootstrap();
