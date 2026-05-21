import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { CatalogController } from '../catalog/catalog.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [OrdersController, CatalogController],
  providers: [OrdersService, PrismaService],
})
export class OrdersModule {}

