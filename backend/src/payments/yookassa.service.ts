import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';

const YOOKASSA_API = 'https://api.yookassa.ru/v3';

export interface YooPayment {
  id: string;
  status: string;
  paid: boolean;
  amount: { value: string; currency: string };
  confirmation?: { type: string; confirmation_url?: string };
  metadata?: Record<string, string>;
}

@Injectable()
export class YookassaService {
  constructor(private readonly config: ConfigService) {}

  isConfigured(): boolean {
    return Boolean(
      this.config.get<string>('YOOKASSA_SHOP_ID')?.trim() &&
        this.config.get<string>('YOOKASSA_SECRET_KEY')?.trim(),
    );
  }

  private authHeader(): string {
    const shopId = this.config.get<string>('YOOKASSA_SHOP_ID')?.trim();
    const secret = this.config.get<string>('YOOKASSA_SECRET_KEY')?.trim();
    if (!shopId || !secret) {
      throw new ServiceUnavailableException(
        'ЮKassa не настроена. Добавьте YOOKASSA_SHOP_ID и YOOKASSA_SECRET_KEY в backend/.env',
      );
    }
    return `Basic ${Buffer.from(`${shopId}:${secret}`).toString('base64')}`;
  }

  async createPayment(params: {
    amount: number;
    description: string;
    returnUrl: string;
    metadata: Record<string, string>;
  }): Promise<YooPayment> {
    const value = params.amount.toFixed(2);
    return this.request<YooPayment>(
      'POST',
      '/payments',
      {
        amount: { value, currency: 'RUB' },
        capture: true,
        confirmation: {
          type: 'redirect',
          return_url: params.returnUrl,
        },
        description: params.description,
        metadata: params.metadata,
      },
      randomUUID(),
    );
  }

  async getPayment(paymentId: string): Promise<YooPayment> {
    return this.request<YooPayment>('GET', `/payments/${paymentId}`);
  }

  private async request<T>(
    method: string,
    path: string,
    body?: object,
    idempotenceKey?: string,
  ): Promise<T> {
    const headers: Record<string, string> = {
      Authorization: this.authHeader(),
      'Content-Type': 'application/json',
    };
    if (idempotenceKey) {
      headers['Idempotence-Key'] = idempotenceKey;
    }

    let response: Response;
    try {
      response = await fetch(`${YOOKASSA_API}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60_000),
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'сетевая ошибка';
      throw new ServiceUnavailableException(
        `Не удалось связаться с ЮKassa: ${detail}`,
      );
    }

    const data = (await response.json()) as T & {
      type?: string;
      description?: string;
    };

    if (!response.ok) {
      const msg =
        (data as { description?: string }).description ||
        `ЮKassa: HTTP ${response.status}`;
      throw new ServiceUnavailableException(msg);
    }

    return data;
  }
}
