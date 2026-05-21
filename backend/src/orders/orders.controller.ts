import { BadRequestException, Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Request } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly prisma: PrismaService,
  ) {}

  @Post()
  create(@Body() createOrderDto: any) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  findAll(@Query() filters: any, @Request() req: any) {
    if (req.user?.role === 'MASTER') {
      filters.scope = 'all';
    }
    return this.ordersService.findAll(filters);
  }

  @Get('statuses')
  async getStatuses() {
    return (this.prisma as any).orderStatus.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  @Get('categories')
  async getCategories() {
    return (this.prisma as any).furnitureCategory.findMany();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateOrderDto: any) {
    return this.ordersService.update(+id, updateOrderDto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body('statusId') statusId: number,
    @Body('userId') userId?: number,
  ) {
    return this.ordersService.updateStatus(+id, statusId, userId);
  }

  @Patch(':id/assign')
  assignMaster(@Param('id') id: string, @Body('masterId') masterId: number) {
    return this.ordersService.assignMaster(+id, masterId);
  }

  @Patch(':id/accept')
  acceptOrder(@Param('id') id: string, @Request() req: any) {
    return this.ordersService.acceptOrder(+id, req.user.id);
  }

  @Patch(':id/release')
  releaseOrder(@Param('id') id: string, @Request() req: any) {
    return this.ordersService.releaseOrder(+id, req.user.id);
  }

  @Patch(':id/cancel')
  cancelOrder(@Param('id') id: string, @Request() req: any) {
    return this.ordersService.cancelOrder(+id, req.user.id);
  }

  @Post(':id/materials')
  addMaterial(
    @Param('id') id: string,
    @Body('materialId') materialId: number,
    @Body('quantity') quantity: number,
  ) {
    return this.ordersService.addMaterialWriteOff(+id, materialId, quantity);
  }

  /** Ручная отметка оплаты администратором. */
  @Post(':id/pay')
  payOrder(@Param('id') id: string, @Request() req: any) {
    if (req.user?.role !== 'ADMIN') {
      throw new BadRequestException(
        'Клиент оплачивает заказ в разделе «Мои заказы»',
      );
    }
    return this.ordersService.payOrder(+id, req.user.id);
  }

  @Post(':id/review')
  addReview(
    @Param('id') id: string,
    @Body('rating') rating: number,
    @Body('comment') comment: string,
    @Request() req: any,
  ) {
    return this.ordersService.addReview(+id, req.user.id, rating, comment);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.ordersService.remove(+id);
  }
}
