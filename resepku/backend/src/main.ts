import 'dotenv/config'; // pastikan JWT_SECRET dari .env terbaca sebelum AuthModule dibuat
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // SECURITY HEADER: helmet menambahkan header seperti X-Content-Type-Options,
  // X-Frame-Options, Strict-Transport-Security, dll. ke setiap response.
  app.use(helmet());

  // ValidationPipe aktif untuk seluruh endpoint (global).
  // whitelist: field yang tidak ada di DTO otomatis dibuang.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Izinkan frontend React (Vite) mengakses backend ini
  app.enableCors({ origin: ['http://localhost:5173'] });

  await app.listen(3000);
}
bootstrap();
