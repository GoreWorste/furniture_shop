import { ConfigService } from '@nestjs/config';
export interface YooPayment {
    id: string;
    status: string;
    paid: boolean;
    amount: {
        value: string;
        currency: string;
    };
    confirmation?: {
        type: string;
        confirmation_url?: string;
    };
    metadata?: Record<string, string>;
}
export declare class YookassaService {
    private readonly config;
    constructor(config: ConfigService);
    isConfigured(): boolean;
    private authHeader;
    createPayment(params: {
        amount: number;
        description: string;
        returnUrl: string;
        metadata: Record<string, string>;
    }): Promise<YooPayment>;
    getPayment(paymentId: string): Promise<YooPayment>;
    private request;
}
