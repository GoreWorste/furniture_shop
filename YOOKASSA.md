# Оплата

По умолчанию **`PAYMENT_MODE=mock`** — демо-оплата без списания (кнопка «Оплатить» в «Мои заказы»).

Для реальной ЮKassa установите `PAYMENT_MODE=yookassa` и настройте ключи ниже.

---

# Оплата через ЮKassa

## Настройка

1. Зарегистрируйтесь на [yookassa.ru](https://yookassa.ru/) и создайте магазин.
2. В личном кабинете: **Интеграция → Ключи API** — скопируйте `shopId` и секретный ключ.
3. В `backend/.env`:

```env
YOOKASSA_SHOP_ID=ваш_shop_id
YOOKASSA_SECRET_KEY=ваш_секретный_ключ
YOOKASSA_RETURN_URL=http://localhost:5173/app/my-orders
```

4. Перезапустите `./start.sh`.

## Тестовый платёж

В тестовом режиме ЮKassa используйте [тестовые карты](https://yookassa.ru/developers/payment-acceptance/testing-and-going-live/testing).

## Webhook (продакшен)

В кабинете ЮKassa укажите URL уведомлений:

```
https://ваш-домен.ru/api/payments/yookassa/webhook
```

Локально webhook недоступен из интернета — после возврата с оплаты статус синхронизируется автоматически (`GET /api/payments/orders/:id/sync`).

## API

| Метод | Путь | Описание |
|--------|------|----------|
| POST | `/api/payments/orders/:orderId/checkout` | Создать платёж, получить `confirmationUrl` (JWT) |
| GET | `/api/payments/orders/:orderId/sync` | Проверить статус после возврата (JWT) |
| POST | `/api/payments/yookassa/webhook` | Уведомления ЮKassa (без JWT) |

Клиент оплачивает завершённые заказы (`COMPLETED`) в разделе **Мои заказы → Оплатить**.
