@echo off
title Matikan Bebek Smart POS
echo.
echo  Mematikan Bebek Smart POS...
echo.
taskkill /FI "WINDOWTITLE eq Bebek Smart - Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Bebek Smart - Frontend*" /F >nul 2>&1
echo  [OK] Aplikasi berhasil dimatikan.
echo.
pause
