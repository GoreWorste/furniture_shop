@echo off
chcp 65001 >nul
setlocal

set "ROOT=%~dp0"
cd /d "%ROOT%"

set "ACTION=%~1"
if "%ACTION%"=="" set "ACTION=up"

set "DB_USER=furniture_admin"
set "DB_NAME=furniture_service"
set "ADMINER_PORT=8888"
set "POSTGRES_PORT=5435"

where docker >nul 2>&1
if errorlevel 1 (
    echo [Ошибка] Docker не найден. Установите Docker Desktop.
    exit /b 1
)

docker compose version >nul 2>&1
if errorlevel 1 (
    echo [Ошибка] Нужен Docker Compose v2: docker compose
    exit /b 1
)

if /i "%ACTION%"=="up" goto :up
if /i "%ACTION%"=="start" goto :up
if /i "%ACTION%"=="down" goto :down
if /i "%ACTION%"=="stop" goto :down
if /i "%ACTION%"=="restart" goto :restart
if /i "%ACTION%"=="ps" goto :ps
if /i "%ACTION%"=="status" goto :ps
echo Использование: docker-db.bat [up^|down^|restart^|ps]
exit /b 1

:up
docker compose up -d
if errorlevel 1 exit /b 1
echo Ожидание PostgreSQL...
set /a N=0
:wait_loop
docker compose exec -T postgres pg_isready -U %DB_USER% -d %DB_NAME% -q >nul 2>&1
if not errorlevel 1 goto :ready
timeout /t 1 /nobreak >nul
set /a N+=1
if %N% lss 60 goto :wait_loop
echo [Ошибка] PostgreSQL не ответил за 60 с.
exit /b 1

:ready
echo.
echo ========================================
echo   База данных (Docker)
echo   PostgreSQL: localhost:%POSTGRES_PORT%
echo   Adminer:    http://localhost:%ADMINER_PORT%
echo.
echo   Вход в Adminer:
echo     Система:      PostgreSQL
echo     Сервер:       postgres
echo     Пользователь: %DB_USER%
echo     Пароль:       furniture123
echo     База:         %DB_NAME%
echo ========================================
exit /b 0

:down
docker compose down
exit /b 0

:restart
docker compose restart
goto :wait_loop

:ps
docker compose ps
exit /b 0
