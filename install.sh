#!/bin/bash
# Первая установка: зависимости + база данных
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT/backend"
FRONTEND_DIR="$ROOT/frontend"

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo ""
echo "========================================"
echo "  МебельСервис — установка"
echo "========================================"
echo ""

command -v node >/dev/null 2>&1 || { echo "Node.js не найден"; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm не найден"; exit 1; }

echo -e "${GREEN}[1/4]${NC} Backend — npm install..."
cd "$BACKEND_DIR"
npm install --legacy-peer-deps

echo -e "${GREEN}[2/4]${NC} Frontend — npm install..."
cd "$FRONTEND_DIR"
npm install
# Vite 5.x — совместим с Node 18 (не ставить Vite 8+)
npm install vite@5.4.11 @vitejs/plugin-react@4.3.4 --save-dev

echo -e "${GREEN}[3/4]${NC} Prisma generate..."
cd "$BACKEND_DIR"
node node_modules/prisma/build/index.js generate

echo -e "${GREEN}[4/4]${NC} База данных..."
USE_DOCKER=0
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1 && [ -f "$ROOT/docker-compose.yml" ]; then
  USE_DOCKER=1
fi

if [ ! -f "$BACKEND_DIR/.env" ] && [ -f "$BACKEND_DIR/.env.example" ]; then
  cp "$BACKEND_DIR/.env.example" "$BACKEND_DIR/.env"
  echo "Создан backend/.env из .env.example"
fi

if [ "$USE_DOCKER" -eq 1 ]; then
  bash "$ROOT/docker-db.sh" up
  cd "$BACKEND_DIR"
  node node_modules/prisma/build/index.js db push --accept-data-loss
  node node_modules/prisma/build/index.js db seed
  if grep -q 'localhost:5432' "$BACKEND_DIR/.env" 2>/dev/null; then
    echo -e "${YELLOW}Подсказка: для Docker укажите в backend/.env порт 5435 в DATABASE_URL (см. ./docker-db.sh up)${NC}"
  fi
elif command -v psql >/dev/null 2>&1; then
  bash "$BACKEND_DIR/scripts/setup-db.sh" || echo -e "${YELLOW}Предупреждение: setup-db.sh завершился с ошибкой${NC}"
  cd "$BACKEND_DIR"
  node node_modules/prisma/build/index.js db push --accept-data-loss
  node node_modules/prisma/build/index.js db seed
else
  echo -e "${YELLOW}Docker и psql не найдены — пропуск настройки БД.${NC}"
  echo "Вариант 1 (рекомендуется): установите Docker и выполните:"
  echo "  ./docker-db.sh up"
  echo "  cd backend && node node_modules/prisma/build/index.js db push"
  echo "  node node_modules/prisma/build/index.js db seed"
  echo "Вариант 2: локальный PostgreSQL — backend/scripts/setup-db.sh"
fi

echo ""
echo "========================================"
echo -e "  ${GREEN}Установка завершена!${NC}"
echo "  Запуск: ./start.sh"
echo "  Adminer (БД UI): http://localhost:8888  (после ./docker-db.sh up)"
echo ""
echo "  Тестовые аккаунты:"
echo "    admin@furniture.ru  / admin123"
echo "    master@furniture.ru / master123"
echo "    client@mail.ru      / client123"
echo "========================================"
echo ""
