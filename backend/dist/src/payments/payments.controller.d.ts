import { PaymentsService } from './payments.service';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    mockPay(orderId: string, req: any): Promise<{
        success: boolean;
        alreadyPaid: boolean;
        orderId: number;
    }>;
    createCheckout(orderId: string, req: any): Promise<{
        success: boolean;
        alreadyPaid: boolean;
        orderId: number;
    } | {
        alreadyPaid: boolean;
        confirmationUrl: string;
        paymentId: string;
    }>;
    syncPayment(orderId: string, req: any): Promise<{
        isPaid: boolean;
        status: string;
    }>;
    webhook(body: any): Promise<{
        ok: boolean;
    }>;
}
