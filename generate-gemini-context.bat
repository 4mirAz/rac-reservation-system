@echo off
cd /d "%~dp0"
title Jana Dokumen Konteks untuk Gemini AI
cls
echo ========================================================
echo   RAC Reservation System - Jana Fail Konteks Gemini
echo ========================================================
echo.
echo Sedang menghimpunkan semua kod dan dokumentasi...
node scripts/bundle-for-gemini.mjs

echo.
echo ========================================================
echo  SELESAI! Fail GEMINI_PROJECT_CONTEXT.md telah dikemaskini.
echo  Awak boleh muat naik fail ini terus ke Gemini (gemini.google.com)
echo  atau Google AI Studio!
echo ========================================================
echo.
pause
