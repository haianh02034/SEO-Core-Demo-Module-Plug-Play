import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { getCorsOptions } from './config/cors-options';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable cookie parsing for httpOnly cookies (important for refresh tokens)
  app.use(cookieParser());

  const configService = app.get(ConfigService);
  const port = configService.get('PORT', 3000);

  app.setGlobalPrefix('api/v1');

  // Enable CORS for cross-origin requests - Dynamic based on environment
  const isDevelopment = process.env.NODE_ENV !== 'production';
  app.enableCors(getCorsOptions(isDevelopment));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  await app.listen(port, '0.0.0.0');

  console.log(`🚀 Application is running on: http://localhost:${port}/api/v1`);
}

bootstrap();
