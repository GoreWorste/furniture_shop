# База данных через Docker

PostgreSQL и веб-интерфейс **Adminer** поднимаются одной командой.

## Требования

- [Docker](https://docs.docker.com/get-docker/) и Docker Compose v2 (`docker compose`)

## Быстрый старт

```bash
# Запуск БД + Adminer
./docker-db.sh up

# Установка схемы и тестовых данных (если ещё не делали)
cd backend
node node_modules/prisma/build/index.js db push
node node_modules/prisma/build/index.js db seed
```

Или всё сразу: `./install.sh` → `./start.sh`

## Адреса

| Сервис     | URL |
|-----------|-----|
| PostgreSQL | `localhost:5435` (по умолчанию; см. `POSTGRES_PORT`) |
| Adminer    | http://localhost:8888 |

## Вход в Adminer

| Поле | Значение |
|------|----------|
| Система | PostgreSQL |
| Сервер | `postgres` |
| Пользователь | `furniture_admin` |
| Пароль | `furniture123` |
| База данных | `furniture_service` |

> В Adminer поле **Сервер** — имя сервиса из `docker-compose.yml`, не `localhost`.

## Команды

```bash
./docker-db.sh up       # запустить
./docker-db.sh down     # остановить
./docker-db.sh restart  # перезапуск
./docker-db.sh ps       # статус
./docker-db.sh logs     # логи
./docker-db.sh reset    # удалить контейнеры и данные (том)
```

Windows: `docker-db.bat up`

## Переменные окружения

Скопируйте `.env.docker.example` → `.env` в корне проекта, чтобы изменить порты или пароли.

`backend/.env` должен совпадать:

```
DATABASE_URL="postgresql://furniture_admin:furniture123@localhost:5435/furniture_service?schema=public"
```

## Свои порты

Скопируйте `.env.docker.example` → `.env` в корне и задайте `POSTGRES_PORT` / `ADMINER_PORT`.  
Тот же порт укажите в `backend/.env` в `DATABASE_URL`.
