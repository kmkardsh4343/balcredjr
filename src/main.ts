import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';

async function bootstrap() {
  dotenv.config();
  const app = await NestFactory.create(AppModule);

  // You can change 23692 to any port if needed
  await app.listen(23692);
  console.log(`Server is listening on localhost:23692`);
}

bootstrap();
