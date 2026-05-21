@echo off
chcp 65001 >nul
setlocal

set "DB_USER=furniture_admin"
set "DB_PASS=furniture123"
set "DB_NAME=furniture_service"

echo Создание пользователя %DB_USER% и базы %DB_NAME%...
echo.

where psql >nul 2>&1
if errorlevel 1 (
    echo [Ошибка] psql не найден. Добавьте PostgreSQL в PATH.
    exit /b 1
)

psql -d postgres -v ON_ERROR_STOP=1 -c "DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '%DB_USER%') THEN CREATE USER %DB_USER% WITH PASSWORD '%DB_PASS%' CREATEDB; ELSE ALTER USER %DB_USER% WITH PASSWORD '%DB_PASS%'; END IF; END $$;"
if errorlevel 1 exit /b 1

psql -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='%DB_NAME%'" | findstr /C:"1" >nul
if errorlevel 1 (
    psql -d postgres -c "CREATE DATABASE %DB_NAME% OWNER %DB_USER%;"
    if errorlevel 1 exit /b 1
)

psql -d postgres -c "GRANT ALL PRIVILEGES ON DATABASE %DB_NAME% TO %DB_USER%;"
if errorlevel 1 exit /b 1

set PGPASSWORD=%DB_PASS%
psql -h localhost -U %DB_USER% -d %DB_NAME% -c "SELECT 'Подключение OK' as status;"
if errorlevel 1 exit /b 1

echo.
echo [OK] База данных готова.
exit /b 0
