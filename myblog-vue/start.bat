@echo off
REM ---------------------------------------------------------------
REM  Personal Blog (Vue 3) - one-click dev server launcher
REM  Double-click this file (or the desktop shortcut bat):
REM  it starts Vite and opens http://localhost:5173/ automatically.
REM ---------------------------------------------------------------
title Personal Blog - Vue Dev Server
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js / npm not found. Please install Node.js 18+ from https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies, please wait...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed. Please check your network and try again.
    pause
    exit /b 1
  )
)

echo.
echo Starting dev server, the browser will open automatically.
echo Make sure the backend myblog-server is already running at http://127.0.0.1:3001
echo If 5173 is busy, check the Local URL printed below instead.
echo Press Ctrl + C or close this window to stop the server.
echo.
call npm run dev -- --open
pause
