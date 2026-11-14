@echo off
title Sistem Tempahan Sumber RAC (Production Mode)
cd /d "%~dp0"

echo ======================================================================
echo     SISTEM TEMPAHAN SUMBER RAC - PRODUCTION BUILD ^& START
echo ======================================================================
echo.
echo [1/2] Sedang membina aplikasi (npm run build)...
call npm.cmd run build

if %errorlevel% neq 0 (
    echo.
    echo [RALAT] Build gagal. Sila semak mesej ralat di atas.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/2] Memulakan pelayan pengeluaran (npm start)...
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"

call npm.cmd run start
pause
