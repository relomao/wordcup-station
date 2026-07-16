import { Module } from '@nestjs/common';

import { AiService } from './ai.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma.service';

@Module({
  controllers: [AppController],
  providers: [PrismaService, AppService, AiService],
})
export class AppModule {}
