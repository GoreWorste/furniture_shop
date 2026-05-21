#!/bin/bash
# Запуск МебельСервис (backend + frontend)
set -e

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT/backend"
FRONTEND_DIR="$ROOT/frontend"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[OK]${NC} $1"; }
warn() { echo -e "${YELLOW}[!]${NC} $1"; }
err()  { echo -e "${RED}[Ошибка]${NC} $1"; exit 1; }

command -v node >/dev/null 2>&1 || err "Node.js не найден. Установите: https://nodejs.org/"

if [ ! -d "$BACKEND_DIR/node_modules" ]; then
  warn "Зависимости backend не установлены. Запустите: ./install.sh"
  exit 1
fi
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
  warn "Зависимости frontend не установлены. Запустите: ./install.sh"
  exit 1
fi

if [ ! -f "$BACKEND_DIR/.env" ]; then
  err "Файл backend/.env не найден"
fi

# PostgreSQL: Docker (приоритет) или локальная установка
DB_OK=0
if command -v docker >/dev/null 2>&1 && docker compose version >/dev/null 2>&1 && [ -f "$ROOT/docker-compose.yml" ]; then
  if ! docker compose ps postgres 2>/dev/null | grep -qE 'running|Up'; then
    log "Запуск PostgreSQL и Adminer (Docker)..."
    bash "$ROOT/docker-db.sh" up
    DB_OK=1
  else
    DB_OK=1
  fi
fi
if [ "$DB_OK" -eq 0 ] && command -v pg_isready >/dev/null 2>&1; then
  if pg_isready -h localhost -p 5432 -q 2>/dev/null; then
    DB_OK=1
  else
    warn "PostgreSQL не отвечает на localhost:5432. Запустите: ./docker-db.sh up"
  fi
elif [ "$DB_OK" -eq 0 ]; then
  warn "БД недоступна. Запустите: ./docker-db.sh up"
fi

cleanup() {
  echo ""
  log "Остановка серверов..."
  [ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null || true
  [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null || true
  exit 0
}
trap cleanup SIGINT SIGTERM

echo ""
echo "========================================"
echo "  МебельСервис — запуск"
echo "========================================"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:3001/api"
echo "  Adminer:  http://localhost:${ADMINER_PORT:-8888}  (UI для PostgreSQL)"
echo "  Ctrl+C — остановить backend и frontend (Docker БД остаётся запущенной)"
echo "========================================"
echo ""

# Освободить порты backend (3001) и frontend (5173)
free_port() {
  local port=$1
  if command -v fuser >/dev/null 2>&1; then
    fuser -k "${port}/tcp" 2>/dev/null || true
  elif command -v lsof >/dev/null 2>&1; then
    lsof -ti:"${port}" | xargs -r kill -9 2>/dev/null || true
  fi
}
free_port 3001
free_port 5173
sleep 1

cd "$BACKEND_DIR"
node node_modules/@nestjs/cli/bin/nest.js start --watch &
BACKEND_PID=$!
log "Backend запущен (PID $BACKEND_PID)"

echo "Ожидание backend на :3001..."
for i in $(seq 1 30); do
  if curl -sf --max-time 1 http://127.0.0.1:3001/api/catalog/categories >/dev/null 2>&1; then
    log "Backend отвечает"
    break
  fi
  sleep 1
  if [ "$i" -eq 30 ]; then
    warn "Backend не ответил за 30 с — проверьте логи выше"
  fi
done

cd "$FRONTEND_DIR"
node node_modules/vite/bin/vite.js &
FRONTEND_PID=$!
log "Frontend запущен (PID $FRONTEND_PID)"

wait
