@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

echo.
echo ========================================
echo   МебельСервис - запуск
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [Ошибка] Node.js не найден. Установите: https://nodejs.org/
    pause
    exit /b 1
)

if not exist "%BACKEND%\node_modules\" (
    echo [Ошибка] Зависимости backend не установлены. Запустите install.bat
    pause
    exit /b 1
)
if not exist "%FRONTEND%\node_modules\" (
    echo [Ошибка] Зависимости frontend не установлены. Запустите install.bat
    pause
    exit /b 1
)
if not exist "%BACKEND%\.env" (
    echo [Ошибка] Файл backend\.env не найден
    pause
    exit /b 1
)

where docker >nul 2>&1
if not errorlevel 1 (
    docker compose version >nul 2>&1
    if not errorlevel 1 if exist "%ROOT%docker-compose.yml" (
        docker compose ps postgres 2>nul | findstr /I "running Up" >nul
        if errorlevel 1 call "%ROOT%docker-db.bat" up
    )
)

echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:3001/api
echo   Adminer:  http://localhost:8888
echo.
echo   Откроются два окна терминала.
echo   Закройте их для остановки серверов.
echo ========================================
echo.

start "МебельСервис - Backend" cmd /k "cd /d "%BACKEND%" && node node_modules\@nestjs\cli\bin\nest.js start --watch"
timeout /t 2 /nobreak >nul
start "МебельСервис - Frontend" cmd /k "cd /d "%FRONTEND%" && node node_modules\vite\bin\vite.js"

echo [OK] Серверы запускаются...
echo.
pause
