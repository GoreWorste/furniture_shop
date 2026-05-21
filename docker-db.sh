#!/bin/bash
# Управление PostgreSQL и Adminer через Docker
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

DB_USER="${POSTGRES_USER:-furniture_admin}"
DB_NAME="${POSTGRES_DB:-furniture_service}"
ADMINER_PORT="${ADMINER_PORT:-8888}"
POSTGRES_PORT="${POSTGRES_PORT:-5435}"

command -v docker >/dev/null 2>&1 || {
  echo -e "${RED}Docker не найден. Установите: https://docs.docker.com/get-docker/${NC}"
  exit 1
}

if ! docker compose version >/dev/null 2>&1; then
  echo -e "${RED}Нужен Docker Compose v2 (команда: docker compose)${NC}"
  exit 1
fi

wait_postgres() {
  echo "Ожидание PostgreSQL..."
  local i=0
  while [ "$i" -lt 60 ]; do
    if docker compose exec -T postgres pg_isready -U "$DB_USER" -d "$DB_NAME" -q 2>/dev/null; then
      echo -e "${GREEN}PostgreSQL готов.${NC}"
      return 0
    fi
    sleep 1
    i=$((i + 1))
  done
  echo -e "${RED}PostgreSQL не ответил за 60 с. Проверьте: docker compose logs postgres${NC}"
  exit 1
}

ACTION="${1:-up}"

case "$ACTION" in
  up|start)
    docker compose up -d
    wait_postgres
    if [ -f "$ROOT/backend/prisma/seed.js" ]; then
      echo "Схема БД и начальные данные (категории, пользователи)..."
      (
        cd "$ROOT/backend"
        export DATABASE_URL="postgresql://${DB_USER}:${POSTGRES_PASSWORD:-furniture123}@localhost:${POSTGRES_PORT}/${DB_NAME}?schema=public"
        node node_modules/prisma/build/index.js db push --accept-data-loss >/dev/null 2>&1
        node prisma/seed.js
      ) || echo -e "${YELLOW}Не удалось выполнить seed. Вручную: cd backend && npm run db:seed${NC}"
    fi
    echo ""
    echo "========================================"
    echo -e "  ${GREEN}База данных (Docker)${NC}"
    echo "  PostgreSQL: localhost:${POSTGRES_PORT}"
    echo "  Adminer:    http://localhost:${ADMINER_PORT}"
    echo ""
    echo "  Вход в Adminer:"
    echo "    Система:  PostgreSQL"
    echo "    Сервер:   postgres"
    echo "    Пользователь: ${DB_USER}"
    echo "    Пароль:   (см. .env или furniture123 по умолчанию)"
    echo "    База:     ${DB_NAME}"
    echo "========================================"
    ;;
  down|stop)
    docker compose down
    echo -e "${GREEN}Контейнеры остановлены.${NC}"
    ;;
  restart)
    docker compose restart
    wait_postgres
    ;;
  logs)
    docker compose logs -f "${2:-}"
    ;;
  ps|status)
    docker compose ps
    ;;
  reset)
    echo -e "${YELLOW}Удаление контейнеров и тома с данными БД...${NC}"
    read -r -p "Продолжить? [y/N] " ans
    case "$ans" in
      y|Y|yes|Yes) docker compose down -v ;;
      *) echo "Отменено."; exit 0 ;;
    esac
    echo -e "${GREEN}Сброс выполнен. Запустите: ./docker-db.sh up${NC}"
    ;;
  *)
    echo "Использование: $0 {up|down|restart|logs|ps|reset}"
    exit 1
    ;;
esac
