@echo off
cd /d "%~dp0"
title RAC Reservation System - Push ke GitHub
cls
echo ========================================================
echo   RAC Reservation System - Push Perubahan ke GitHub
echo ========================================================
echo.

git status --short
echo.
set /p msg="Masukkan nota/mesej perubahan (tekan Enter untuk lalai): "
if "%msg%"=="" set msg=Kemaskini kod sistem tempahan RAC

echo.
echo [1/3] Menyimpan perubahan fail...
git add .

echo [2/3] Merekod commit...
git commit -m "%msg%"

echo [3/3] Menolak ke GitHub (branch: main)...
git push origin main

echo.
echo ========================================================
echo  BERJAYA! Kod telah dipush ke GitHub.
echo  Vercel akan membina (auto-deploy) versi terbaru secara automatik.
echo ========================================================
echo.
pause
