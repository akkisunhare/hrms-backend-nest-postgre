import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Security Headers
  app.use(helmet());

  // Global API Prefix (exclude health routes so they are cleanly accessible)
  app.setGlobalPrefix('api/v1', {
    exclude: ['api/health', 'health'],
  });

  // Cross-Origin Resource Sharing (CORS)
  app.enableCors({
    origin: 'http://localhost:4200',
    credentials: true,
  });

  // Global Validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global Exception Filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('Emossy HRMS API')
    .setDescription(
      'Production-grade Authentication and User Management APIs for Emossy SaaS',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT Bearer token',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  await app.listen(port);

  logger.log(`================================================================`);
  logger.log(`🚀 Emossy Backend is LIVE on port: ${port}`);
  logger.log(`🩺 Health Check URL:              http://localhost:${port}/api/health`);
  logger.log(`📚 Swagger API Documentation:      http://localhost:${port}/api/docs`);
  logger.log(`🔐 Auth Endpoints Base:           http://localhost:${port}/api/v1/auth`);
  logger.log(`================================================================`);
}

void bootstrap();
