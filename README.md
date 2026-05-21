# МебельСервис

Веб-приложение для сервиса ремонта и реставрации мебели: публичный сайт с каталогом услуг, личные кабинеты клиента, мастера и администратора, учёт заказов, склада и оплаты.

## Возможности

- **Главная страница** — каталог услуг (категории мебели и цены в ₽), чат поддержки на базе ИИ (OpenRouter).
- **Клиент** — создание и редактирование заявок, демо-оплата завершённых заказов, отзывы.
- **Мастер** — просмотр и принятие заказов, смена статусов, списание материалов.
- **Администратор** — дашборд, все заказы, клиенты и мастера, склад, отчёты.
- **Тема** — светлая / тёмная, режим для слабовидящих.
- **Оплата** — демо-режим (`PAYMENT_MODE=mock`) или интеграция с [ЮKassa](YOOKASSA.md).

## Стек

| Часть | Технологии |
|--------|------------|
| Frontend | React 18, TypeScript, Vite 5, Ant Design, React Router |
| Backend | NestJS 10, Prisma, PostgreSQL, JWT |
| БД | PostgreSQL 16 (Docker или локально) |
| ИИ-чат | OpenRouter API |
| Платежи | ЮKassa API (опционально) |

## Требования

- **Node.js** 18+ (рекомендуется 20+)
- **npm**
- **PostgreSQL** — локально (порт 5432) или через **Docker** (порт 5435 по умолчанию)

## Быстрый старт

```bash
# 1. Установка зависимостей и первичное заполнение БД
./install.sh

# 2. Настройка окружения (если не создан автоматически)
cp backend/.env.example backend/.env
# Отредактируйте backend/.env — как минимум DATABASE_URL и JWT_SECRET

# 3. Запуск backend + frontend
./start.sh
```

После запуска:

| Сервис | URL |
|--------|-----|
| Сайт | http://localhost:5173 |
| API | http://localhost:3001/api |
| Adminer (UI БД) | http://localhost:8888 |

> Не открывайте frontend на порту 3001 — там работает только API.

## Тестовые аккаунты

| Роль | Email | Пароль |
|------|-------|--------|
| Администратор | admin@furniture.ru | admin123 |
| Мастер | master@furniture.ru | master123 |
| Клиент | client@mail.ru | client123 |

После входа клиент попадает в профиль; заказы — в раздел **Мои заказы** (`/app/my-orders`).

## Настройка `backend/.env`

Скопируйте `backend/.env.example` в `backend/.env`.

```env
# PostgreSQL
# Docker:  localhost:5435
# Локально: localhost:5432
DATABASE_URL="postgresql://furniture_admin:furniture123@localhost:5432/furniture_service?schema=public"

JWT_SECRET="change-me-in-production"
PORT=3001
SITE_URL=http://localhost:5173

# Чат поддержки (https://openrouter.ai/keys)
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=openrouter/free

# Оплата: mock | yookassa
PAYMENT_MODE=mock
```

### База данных

**Docker (рекомендуется для разработки):**

```bash
./docker-db.sh up      # PostgreSQL + Adminer, автоматически db push + seed
```

В `DATABASE_URL` укажите порт **5435**, если используете Docker из `docker-compose.yml`.

**Локальный PostgreSQL:**

```bash
cd backend && bash scripts/setup-db.sh
node node_modules/prisma/build/index.js db push --accept-data-loss
node prisma/seed.js
```

**Повторное заполнение категорий и демо-данных:**

```bash
cd backend && node prisma/seed.js
```

### Чат поддержки

1. Получите ключ на [openrouter.ai/keys](https://openrouter.ai/keys).
2. Добавьте `OPENROUTER_API_KEY` в `backend/.env`.
3. Перезапустите `./start.sh`.

Бот отвечает на русском, цены только в **рублях (₽)**, даёт ссылки на создание заказа.

### Оплата

- **`PAYMENT_MODE=mock`** (по умолчанию) — демо-оплата без списания в «Мои заказы».
- **`PAYMENT_MODE=yookassa`** — реальная оплата через ЮKassa. Подробнее: [YOOKASSA.md](YOOKASSA.md).

## Скрипты

| Команда | Описание |
|---------|----------|
| `./install.sh` | Установка npm-зависимостей, Prisma, БД и seed |
| `./start.sh` | Запуск backend (watch) и frontend (Vite) |
| `./docker-db.sh up` | Docker: PostgreSQL + Adminer + seed |
| `./docker-db.sh down` | Остановка контейнеров |
| `cd backend && npm run start:dev` | Только backend |
| `cd frontend && npm run dev` | Только frontend |
| `cd backend && npm run db:seed` | Заполнить БД тестовыми данными |

## Структура проекта

```
FurnitureService/
├── backend/                 # NestJS API
│   ├── prisma/              # Схема, seed
│   ├── src/
│   │   ├── auth/            # JWT, вход, регистрация
│   │   ├── orders/          # Заказы
│   │   ├── catalog/         # Публичный каталог услуг
│   │   ├── payments/        # Оплата (demo / ЮKassa)
│   │   ├── support/         # Чат OpenRouter
│   │   ├── users/           # Пользователи, клиенты, мастера
│   │   ├── materials/       # Склад
│   │   └── reports/         # Отчёты
│   └── .env                 # Секреты (не коммитить)
├── frontend/                # React SPA
│   ├── src/
│   │   ├── pages/           # Страницы
│   │   ├── components/      # UI, чат, layout
│   │   └── context/         # Auth, тема
│   └── public/
├── docker-compose.yml       # PostgreSQL + Adminer
├── start.sh
├── install.sh
└── docker-db.sh
```

## API (основное)

Префикс: `/api`

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/auth/login` | Вход |
| POST | `/auth/register` | Регистрация |
| GET | `/catalog/categories` | Категории услуг (без авторизации) |
| POST | `/support/chat` | Чат поддержки (без авторизации) |
| GET/POST | `/orders` | Заказы (JWT) |
| POST | `/payments/orders/:id/pay` | Демо-оплата (JWT, клиент) |

## Роли и маршруты

| Роль | Разделы |
|------|---------|
| CLIENT | `/app/my-orders`, `/app/profile` |
| MASTER | `/app/orders` |
| ADMIN | `/app/dashboard`, `/app/orders`, `/app/clients`, `/app/warehouse` |

## Статусы заказов

`NEW` → `PENDING` → `IN_PROGRESS` → `COMPLETED` / `CANCELLED`

Оплата доступна клиенту для завершённых (`COMPLETED`) неоплаченных заказов.

## Docker

Подробнее: [DOCKER.md](DOCKER.md)

Adminer: http://localhost:8888  
- Система: PostgreSQL  
- Сервер: `postgres` (в Docker) или `localhost`  
- Пользователь / пароль: `furniture_admin` / `furniture123`  
- База: `furniture_service`

## Устранение неполадок

**Нет категорий на сайте** — выполните seed:

```bash
cd backend && node prisma/seed.js
```

**Ошибка входа / 401** — убедитесь, что открываете http://localhost:5173, backend слушает 3001, в `.env` верный `DATABASE_URL`.

**Чат: «пустой ответ»** — проверьте `OPENROUTER_API_KEY`, перезапустите backend; используйте модель `openrouter/free`.

**Два PostgreSQL** — локальный (5432) и Docker (5435); `DATABASE_URL` должен указывать на ту БД, куда вы делали `db push` и `seed`.

## Лицензия

Учебный / демонстрационный проект.
