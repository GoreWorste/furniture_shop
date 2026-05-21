import { Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /** Демо-оплата (без ЮKassa). */
  @Post('orders/:orderId/pay')
  @UseGuards(JwtAuthGuard)
  mockPay(@Param('orderId') orderId: string, @Request() req: any) {
    return this.paymentsService.mockPay(+orderId, req.user.id);
  }

  @Post('orders/:orderId/checkout')
  @UseGuards(JwtAuthGuard)
  createCheckout(@Param('orderId') orderId: string, @Request() req: any) {
    return this.paymentsService.createCheckout(+orderId, req.user.id);
  }

  @Get('orders/:orderId/sync')
  @UseGuards(JwtAuthGuard)
  syncPayment(@Param('orderId') orderId: string, @Request() req: any) {
    return this.paymentsService.syncOrderPayment(+orderId, req.user.id);
  }

  /** Уведомления ЮKassa (без JWT). */
  @Post('yookassa/webhook')
  webhook(@Body() body: any) {
    return this.paymentsService.handleWebhook(body);
  }
}
