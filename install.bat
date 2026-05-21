@echo off
chcp 65001 >nul
setlocal

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

echo.
echo ========================================
echo   МебельСервис - установка
echo ========================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [Ошибка] Node.js не найден. Установите: https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Backend - npm install...
cd /d "%BACKEND%"
call npm install --legacy-peer-deps
if errorlevel 1 goto :error

echo [2/4] Frontend - npm install...
cd /d "%FRONTEND%"
call npm install
if errorlevel 1 goto :error
call npm install vite@5.4.11 @vitejs/plugin-react@4.3.4 --save-dev
if errorlevel 1 goto :error

echo [3/4] Prisma generate...
cd /d "%BACKEND%"
node node_modules\prisma\build\index.js generate
if errorlevel 1 goto :error

echo [4/4] База данных...
if not exist "%BACKEND%\.env" if exist "%BACKEND%\.env.example" (
    copy /Y "%BACKEND%\.env.example" "%BACKEND%\.env" >nul
    echo Создан backend\.env из .env.example
)

where docker >nul 2>&1
if not errorlevel 1 (
    docker compose version >nul 2>&1
    if not errorlevel 1 if exist "%ROOT%docker-compose.yml" (
        call "%ROOT%docker-db.bat" up
        if not errorlevel 1 (
            cd /d "%BACKEND%"
            node node_modules\prisma\build\index.js db push --accept-data-loss
            node node_modules\prisma\build\index.js db seed
            goto :done
        )
    )
)

where psql >nul 2>&1
if errorlevel 1 (
    echo [!] Docker и psql не найдены - пропуск настройки БД.
    echo     Установите Docker Desktop и запустите: docker-db.bat up
    goto :done
)

call "%ROOT%setup-db.bat"
if errorlevel 1 (
    echo [!] setup-db.bat завершился с ошибкой - проверьте PostgreSQL
)
cd /d "%BACKEND%"
node node_modules\prisma\build\index.js db push --accept-data-loss
node node_modules\prisma\build\index.js db seed

:done
echo.
echo ========================================
echo   Установка завершена!
echo   Запуск: start.bat
echo   Adminer: http://localhost:8888
echo.
echo   Тестовые аккаунты:
echo     admin@furniture.ru  / admin123
echo     master@furniture.ru / master123
echo     client@mail.ru      / client123
echo ========================================
echo.
pause
exit /b 0

:error
echo.
echo [Ошибка] Установка прервана.
pause
exit /b 1
