import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { ResepModule } from './resep/resep.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule, ResepModule],
})
export class AppModule {}
