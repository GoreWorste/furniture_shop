import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma.service';
import { YookassaService } from './yookassa.service';
export declare class PaymentsService {
    private readonly prisma;
    private readonly yookassa;
    private readonly config;
    constructor(prisma: PrismaService, yookassa: YookassaService, config: ConfigService);
    mockPay(orderId: number, userId: number): Promise<{
        success: boolean;
        alreadyPaid: boolean;
        orderId: number;
    }>;
    createCheckout(orderId: number, userId: number): Promise<{
        success: boolean;
        alreadyPaid: boolean;
        orderId: number;
    } | {
        alreadyPaid: boolean;
        confirmationUrl: string;
        paymentId: string;
    }>;
    syncOrderPayment(orderId: number, userId: number): Promise<{
        isPaid: boolean;
        status: string;
    }>;
    handleWebhook(payload: {
        event?: string;
        object?: {
            id?: string;
            status?: string;
            paid?: boolean;
        };
    }): Promise<{
        ok: boolean;
    }>;
    private getOrderForPayment;
    private completePayment;
}
