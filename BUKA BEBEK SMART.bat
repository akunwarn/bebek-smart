@echo off
title Bebek Smart POS - Warung Nasi Bebek Mbak Tia
color 0A

echo.
echo  ================================================
echo    ^>^>  BEBEK SMART POS - Warung Mbak Tia  ^<^<
echo  ================================================
echo.

:: Cari Node.js otomatis
set NODE_PATH=
if exist "C:\Program Files\nodejs\node.exe" set NODE_PATH=C:\Program Files\nodejs
if exist "C:\Program Files (x86)\nodejs\node.exe" set NODE_PATH=C:\Program Files (x86)\nodejs
if exist "D:\nodejs\node.exe" set NODE_PATH=D:\nodejs
if exist "D:\node\node.exe" set NODE_PATH=D:\node

if "%NODE_PATH%"=="" (
  echo  [ERROR] Node.js tidak ditemukan!
  echo  Pastikan Node.js sudah terinstall.
  pause
  exit
)

set PATH=%NODE_PATH%;%PATH%
echo  [OK] Node.js ditemukan di: %NODE_PATH%

:: Ambil lokasi folder bebek-smart dari lokasi file BAT ini
set ROOT=%~dp0

:: Cek apakah file .env sudah ada (wajib untuk versi online/PostgreSQL)
if not exist "%ROOT%backend\.env" (
  echo.
  echo  ================================================
  echo    [ERROR] File backend\.env belum ada!
  echo  ================================================
  echo.
  echo  Aplikasi versi ini menggunakan database online ^(PostgreSQL/Supabase^).
  echo  Buat file backend\.env berisi DATABASE_URL, JWT_SECRET, dst.
  echo  Contoh format ada di file backend\.env.example
  echo.
  echo  Pastikan juga komputer terhubung ke internet.
  echo.
  pause
  exit
)

echo  [OK] Folder aplikasi: %ROOT%
echo.
echo  Memulai Backend...
start "Bebek Smart - Backend" cmd /k "set PATH=%NODE_PATH%;%PATH% && cd /d "%ROOT%backend" && node server.js"

echo  Menunggu backend siap...
timeout /t 3 /nobreak >nul

echo  Memulai Frontend...
start "Bebek Smart - Frontend" cmd /k "set PATH=%NODE_PATH%;%PATH% && cd /d "%ROOT%frontend" && npm run dev"

echo  Menunggu frontend siap...
timeout /t 5 /nobreak >nul

echo.
echo  ================================================
echo    Membuka browser...
echo    Alamat: http://localhost:5173
echo  ================================================
echo.

start http://localhost:5173

echo  Aplikasi sudah berjalan!
echo  Tutup 2 jendela CMD yang terbuka untuk mematikan aplikasi.
echo.
pause
