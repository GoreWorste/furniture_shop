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
exports.YookassaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto_1 = require("crypto");
const YOOKASSA_API = 'https://api.yookassa.ru/v3';
let YookassaService = class YookassaService {
    constructor(config) {
        this.config = config;
    }
    isConfigured() {
        return Boolean(this.config.get('YOOKASSA_SHOP_ID')?.trim() &&
            this.config.get('YOOKASSA_SECRET_KEY')?.trim());
    }
    authHeader() {
        const shopId = this.config.get('YOOKASSA_SHOP_ID')?.trim();
        const secret = this.config.get('YOOKASSA_SECRET_KEY')?.trim();
        if (!shopId || !secret) {
            throw new common_1.ServiceUnavailableException('ЮKassa не настроена. Добавьте YOOKASSA_SHOP_ID и YOOKASSA_SECRET_KEY в backend/.env');
        }
        return `Basic ${Buffer.from(`${shopId}:${secret}`).toString('base64')}`;
    }
    async createPayment(params) {
        const value = params.amount.toFixed(2);
        return this.request('POST', '/payments', {
            amount: { value, currency: 'RUB' },
            capture: true,
            confirmation: {
                type: 'redirect',
                return_url: params.returnUrl,
            },
            description: params.description,
            metadata: params.metadata,
        }, (0, crypto_1.randomUUID)());
    }
    async getPayment(paymentId) {
        return this.request('GET', `/payments/${paymentId}`);
    }
    async request(method, path, body, idempotenceKey) {
        const headers = {
            Authorization: this.authHeader(),
            'Content-Type': 'application/json',
        };
        if (idempotenceKey) {
            headers['Idempotence-Key'] = idempotenceKey;
        }
        let response;
        try {
            response = await fetch(`${YOOKASSA_API}${path}`, {
                method,
                headers,
                body: body ? JSON.stringify(body) : undefined,
                signal: AbortSignal.timeout(60000),
            });
        }
        catch (err) {
            const detail = err instanceof Error ? err.message : 'сетевая ошибка';
            throw new common_1.ServiceUnavailableException(`Не удалось связаться с ЮKassa: ${detail}`);
        }
        const data = (await response.json());
        if (!response.ok) {
            const msg = data.description ||
                `ЮKassa: HTTP ${response.status}`;
            throw new common_1.ServiceUnavailableException(msg);
        }
        return data;
    }
};
exports.YookassaService = YookassaService;
exports.YookassaService = YookassaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], YookassaService);
//# sourceMappingURL=yookassa.service.js.map