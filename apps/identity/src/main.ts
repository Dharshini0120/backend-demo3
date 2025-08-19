import { NestFactory } from '@nestjs/core';
import { IdentityAppModule } from './identity.module';
import { Request, Response } from 'express';
import { GlobalExceptionFilter } from '../../../libs/error/src/lib/filters/global-exception.filter';
import * as dotenv from 'dotenv';

async function bootstrap() {
  const app = await NestFactory.create(IdentityAppModule);

  // Enable CORS
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type,Authorization,orgId,subOrgId,processId,userId,roleName',
  });

  // Global exception filter for consistent error handling
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global validation pipe disabled as per requirement to remove struct validation
  // app.useGlobalPipes(
  //   new ValidationPipe({
  //     whitelist: true, // Strip properties that don't have decorators
  //     forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are present
  //     transform: true, // Automatically transform payloads to DTO instances
  //     transformOptions: {
  //       enableImplicitConversion: true, // Allow implicit type conversion
  //     },
  //   })
  // );

  // Add simple health check endpoint
  app.use('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: "success",
      message: "Service is healthy",
      data: {
        health: 'ok',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
      }
    });
  });
dotenv.config();
  await app.listen(process.env.PORT ?? 4001);
  console.log(`✅ Commit check`);
  console.log(`🚀 Healthcare Assessment API is running on: http://${process.env.HOST}:${process.env.PORT ?? 4001}`);
  console.log(`📊 GraphQL Playground: http://${process.env.HOST}:${process.env.PORT ?? 4001}/graphql`);
  console.log(`✅ Error handling system is active`);
}

bootstrap();
