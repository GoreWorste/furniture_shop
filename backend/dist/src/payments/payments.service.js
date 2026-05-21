"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma.service");
const yookassa_service_1 = require("./yookassa.service");
let PaymentsService = class PaymentsService {
    constructor(prisma, yookassa, config) {
        this.prisma = prisma;
        this.yookassa = yookassa;
        this.config = config;
    }
    async mockPay(orderId, userId) {
        const order = await this.getOrderForPayment(orderId, userId);
        if (order.isPaid) {
            return { success: true, alreadyPaid: true, orderId };
        }
        await this.prisma.$transaction([
            this.prisma.order.update({
                where: { id: orderId },
                data: { isPaid: true },
            }),
            this.prisma.payment.create({
                data: {
                    orderId,
                    userId,
                    amount: order.totalCost,
                    provider: 'demo',
                    status: 'succeeded',
                    paidAt: new Date(),
                },
            }),
        ]);
        return { success: true, alreadyPaid: false, orderId };
    }
    async createCheckout(orderId, userId) {
        const mode = this.config.get('PAYMENT_MODE')?.trim() || 'mock';
        if (mode === 'mock') {
            return this.mockPay(orderId, userId);
        }
        const order = await this.getOrderForPayment(orderId, userId);
        if (order.isPaid) {
            return {
                alreadyPaid: true,
                confirmationUrl: null,
                paymentId: null,
            };
        }
        const amount = Number(order.totalCost);
        const pending = await this.prisma.payment.findFirst({
            where: { orderId, status: 'pending', yookassaId: { not: null } },
            orderBy: { createdAt: 'desc' },
        });
        if (pending?.yookassaId) {
            const remote = await this.yookassa.getPayment(pending.yookassaId);
            if (remote.status === 'succeeded' && remote.paid) {
                await this.completePayment(pending.id, orderId, userId);
                return {
                    alreadyPaid: true,
                    confirmationUrl: null,
                    paymentId: pending.yookassaId,
                };
            }
            if (remote.status === 'pending' && remote.confirmation?.confirmation_url) {
                return {
                    alreadyPaid: false,
                    confirmationUrl: remote.confirmation.confirmation_url,
                    paymentId: pending.yookassaId,
                };
            }
            await this.prisma.payment.update({
                where: { id: pending.id },
                data: { status: 'canceled' },
            });
        }
        const returnBase = this.config.get('YOOKASSA_RETURN_URL')?.trim() ||
            'http://localhost:5173/app/my-orders';
        const returnUrl = `${returnBase.replace(/\/$/, '')}?payment_return=1&orderId=${orderId}`;
        const remote = await this.yookassa.createPayment({
            amount,
            description: `Оплата заказа #${orderId} — МебельСервис`,
            returnUrl,
            metadata: {
                order_id: String(orderId),
                user_id: String(userId),
            },
        });
        if (!remote.confirmation?.confirmation_url) {
            throw new common_1.BadRequestException('ЮKassa не вернула ссылку на оплату');
        }
        await this.prisma.payment.create({
            data: {
                orderId,
                userId,
                amount: order.totalCost,
                yookassaId: remote.id,
                status: 'pending',
                provider: 'yookassa',
            },
        });
        return {
            alreadyPaid: false,
            confirmationUrl: remote.confirmation.confirmation_url,
            paymentId: remote.id,
        };
    }
    async syncOrderPayment(orderId, userId) {
        const order = await this.prisma.order.findUnique({ where: { id: orderId } });
        if (!order)
            throw new common_1.NotFoundException('Заказ не найден');
        if (order.clientId !== userId) {
            throw new common_1.ForbiddenException('Нет доступа к заказу');
        }
        if (order.isPaid)
            return { isPaid: true, status: 'succeeded' };
        const payment = await this.prisma.payment.findFirst({
            where: { orderId, status: 'pending', yookassaId: { not: null } },
            orderBy: { createdAt: 'desc' },
        });
        if (!payment?.yookassaId) {
            return { isPaid: false, status: 'no_payment' };
        }
        const remote = await this.yookassa.getPayment(payment.yookassaId);
        if (remote.status === 'succeeded' && remote.paid) {
            await this.completePayment(payment.id, orderId, userId);
            return { isPaid: true, status: 'succeeded' };
        }
        if (['canceled', 'cancelled'].includes(remote.status)) {
            await this.prisma.payment.update({
                where: { id: payment.id },
                data: { status: 'canceled' },
            });
            return { isPaid: false, status: 'canceled' };
        }
        return { isPaid: false, status: remote.status };
    }
    async handleWebhook(payload) {
        const paymentId = payload.object?.id;
        if (!paymentId)
            return { ok: true };
        const local = await this.prisma.payment.findUnique({
            where: { yookassaId: paymentId },
        });
        if (!local)
            return { ok: true };
        const remote = await this.yookassa.getPayment(paymentId);
        if (remote.status === 'succeeded' && remote.paid) {
            await this.completePayment(local.id, local.orderId, local.userId);
        }
        else if (['canceled', 'cancelled'].includes(remote.status)) {
            await this.prisma.payment.update({
                where: { id: local.id },
                data: { status: 'canceled' },
            });
        }
        return { ok: true };
    }
    async getOrderForPayment(orderId, userId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { status: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Заказ не найден');
        if (order.clientId !== userId) {
            throw new common_1.ForbiddenException('Оплатить может только владелец заказа');
        }
        if (order.status.code !== 'COMPLETED') {
            throw new common_1.BadRequestException('Оплата доступна только для завершённых заказов');
        }
        const amount = Number(order.totalCost);
        if (!amount || amount <= 0) {
            throw new common_1.BadRequestException('Сумма заказа должна быть больше 0');
        }
        return order;
    }
    async completePayment(paymentId, orderId, userId) {
        const order = await this.prisma.order.findUnique({ where: { id: orderId } });
        if (!order || order.isPaid) {
            await this.prisma.payment.update({
                where: { id: paymentId },
                data: { status: 'succeeded', paidAt: new Date() },
            });
            return;
        }
        await this.prisma.$transaction([
            this.prisma.order.update({
                where: { id: orderId },
                data: { isPaid: true },
            }),
            this.prisma.payment.update({
                where: { id: paymentId },
                data: { status: 'succeeded', paidAt: new Date() },
            }),
        ]);
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        yookassa_service_1.YookassaService,
        config_1.ConfigService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map