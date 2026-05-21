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
exports.SupportService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma.service");
const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const FALLBACK_MODELS = [
    'openrouter/free',
    'liquid/lfm-2.5-1.2b-instruct:free',
    'meta-llama/llama-3.2-3b-instruct:free',
];
let SupportService = class SupportService {
    constructor(config, prisma) {
        this.config = config;
        this.prisma = prisma;
    }
    async chat(messages, isAuthenticated = false) {
        const apiKey = this.config.get('OPENROUTER_API_KEY')?.trim();
        if (!apiKey) {
            throw new common_1.ServiceUnavailableException('Чат поддержки не настроен. Добавьте OPENROUTER_API_KEY в backend/.env');
        }
        const primaryModel = this.config.get('OPENROUTER_MODEL')?.trim() ||
            'openrouter/free';
        const systemPrompt = await this.buildSystemPrompt(isAuthenticated);
        const chatMessages = [
            { role: 'system', content: systemPrompt },
            ...messages.map((m) => ({ role: m.role, content: m.content })),
        ];
        const modelsToTry = [
            primaryModel,
            ...FALLBACK_MODELS.filter((m) => m !== primaryModel),
        ];
        let lastError = 'Пустой ответ от модели';
        for (const model of modelsToTry) {
            try {
                const reply = await this.requestChat(apiKey, model, chatMessages);
                if (reply)
                    return { reply: this.normalizeReply(reply) };
            }
            catch (err) {
                lastError = err instanceof Error ? err.message : String(err);
            }
        }
        throw new common_1.BadGatewayException(lastError);
    }
    async requestChat(apiKey, model, messages) {
        const body = {
            model,
            messages,
            max_tokens: 800,
            temperature: 0.6,
            reasoning: { effort: 'low', exclude: true },
        };
        let response;
        try {
            response = await fetch(OPENROUTER_URL, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': 'http://localhost:5173',
                    'X-Title': 'MebelServis',
                },
                body: JSON.stringify(body),
                signal: AbortSignal.timeout(90000),
            });
        }
        catch (err) {
            const detail = err instanceof Error ? err.message : 'сетевая ошибка';
            throw new common_1.BadGatewayException(`Не удалось связаться с OpenRouter: ${detail}`);
        }
        const data = (await response.json());
        if (!response.ok) {
            const msg = data.error?.message || `OpenRouter: ${response.status}`;
            throw new common_1.BadGatewayException(msg);
        }
        return this.extractReply(data.choices?.[0]?.message);
    }
    extractReply(message) {
        if (!message)
            return null;
        const content = message.content?.trim();
        if (content)
            return content;
        const fromDetails = (message.reasoning_details || [])
            .map((d) => d.text?.trim())
            .filter(Boolean)
            .join('\n')
            .trim();
        if (fromDetails.length > 30)
            return fromDetails;
        const reasoning = message.reasoning?.trim();
        if (reasoning && reasoning.length > 30)
            return reasoning;
        return null;
    }
    normalizeReply(text) {
        return text
            .replace(/\$\s*(\d[\d\s,.]*)/g, '$1 ₽')
            .replace(/(\d[\d\s,.]*)\s*(USD|EUR|долл\.?|долларов?|евро)/gi, '$1 ₽')
            .replace(/в вашей валюте/gi, 'в рублях')
            .replace(/вашей валюте/gi, 'рублях')
            .replace(/(\d[\d\s,.]*)\s*руб(?!\.|л)/gi, '$1 ₽');
    }
    getSiteUrl() {
        return (this.config.get('SITE_URL')?.trim() ||
            this.config.get('FRONTEND_URL')?.trim() ||
            'http://localhost:5173').replace(/\/$/, '');
    }
    async buildSystemPrompt(isAuthenticated) {
        const site = this.getSiteUrl();
        const orderLink = isAuthenticated
            ? `[Создать заказ](${site}/app/my-orders)`
            : `[Войти и создать заказ](${site}/login) (или [регистрация](${site}/register))`;
        let servicesBlock = 'Диван, кресло, шкаф, стол, кровать и другая мебель — цены уточняются после осмотра.';
        try {
            const categories = await this.prisma.furnitureCategory.findMany({
                orderBy: { id: 'asc' },
                select: { name: true, basePrice: true, description: true },
            });
            if (categories.length) {
                servicesBlock = categories
                    .map((c) => `• ${c.name}: от ${Number(c.basePrice).toLocaleString('ru-RU')} ₽. ${c.description || ''}`.trim())
                    .join('\n');
            }
        }
        catch {
        }
        return `Ты — вежливый бот поддержки сервиса «МебельСервис» (ремонт и реставрация мебели в Москве, Россия).

Отвечай кратко, по делу, на русском языке.

ВАЛЮТА (обязательно):
- Все цены ТОЛЬКО в российских рублях: формат «5 000 ₽» или «5 000 руб.»
- ЗАПРЕЩЕНО: доллары, USD, EUR, $, «ваша валюта», «в вашей валюте», другие валюты.
- Сервис работает только в России, оплата в рублях.

Оформление заказа:
- При вопросах «как заказать», «оформить заявку», «создать заказ» — обязательно дай кликабельную markdown-ссылку: ${orderLink}
- После входа клиент нажимает «Создать заявку» в разделе «Мои заказы».

Помогай с: услугами и ценами в ₽, сроками (1–3 дня), гарантией (12 месяцев), записью мастера.
Телефон: 8 (800) 000-00-00. Режим: Пн–Пт 9:00–20:00, Сб 10:00–18:00.
Не выдумывай цены вне списка. Не запрашивай пароли и платёжные данные.
Используй markdown-ссылки [текст](url) для переходов на сайт.

Услуги и ориентировочные цены (в рублях):
${servicesBlock}`;
    }
};
exports.SupportService = SupportService;
exports.SupportService = SupportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], SupportService);
//# sourceMappingURL=support.service.js.map