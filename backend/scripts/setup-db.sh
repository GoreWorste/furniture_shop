#!/bin/bash
# Создание пользователя и БД PostgreSQL для проекта
set -e

DB_USER="${DB_USER:-furniture_admin}"
DB_PASS="${DB_PASS:-furniture123}"
DB_NAME="${DB_NAME:-furniture_service}"

echo "Создание пользователя $DB_USER и базы $DB_NAME..."

psql -d postgres -v ON_ERROR_STOP=1 <<SQL
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '$DB_USER') THEN
    CREATE USER $DB_USER WITH PASSWORD '$DB_PASS' CREATEDB;
  ELSE
    ALTER USER $DB_USER WITH PASSWORD '$DB_PASS';
  END IF;
END
\$\$;
SQL

if ! psql -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" | grep -q 1; then
  psql -d postgres -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;"
fi

psql -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;"

echo "Готово. Проверка подключения..."
PGPASSWORD="$DB_PASS" psql -h localhost -U "$DB_USER" -d "$DB_NAME" -c "SELECT 'OK' as status;"
