@echo off
title Sistem Tempahan Sumber RAC (Railway Assets Corporation)
cd /d "%~dp0"

echo ======================================================================
echo           SISTEM TEMPAHAN SUMBER RAC (Railway Assets Corporation)
echo ======================================================================
echo.
echo [1/3] Memeriksa persekitaran Node.js & fail konfigurasi...

if not exist ".env.local" (
    echo [AMARAN] Fail .env.local tidak dijumpai! Sila pastikan .env.local wujud.
    echo.
)

if not exist "node_modules" (
    echo [INFO] Pakej node_modules belum dipasang. Memasang sekarang...
    call npm.cmd install
)

:: Pastikan port 3000 dibersihkan daripada proses lama yang tersangkut
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING 2^>nul') do (
    echo [INFO] Menutup proses lama pada port 3000...
    taskkill /f /pid %%a >nul 2>&1
)

echo [2/3] Membuka pelayar web di http://localhost:3000 dalam beberapa saat...
start "" cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:3000"

echo [3/3] Memulakan pelayan Next.js (npm run dev)...
echo.
echo Tip: Tekan Ctrl+C pada bila-bila masa untuk menghentikan pelayan.
echo ======================================================================
echo.

call npm.cmd run dev

if %errorlevel% neq 0 (
    echo.
    echo [RALAT] Pelayan terhenti dengan ralat.
    pause
)
