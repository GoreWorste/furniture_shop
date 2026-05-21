import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { YookassaService } from './yookassa.service';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, YookassaService, PrismaService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
