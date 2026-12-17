@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22 or later from https://nodejs.org/ then run START.cmd again.
  pause
  exit /b 1
)
if not exist node_modules\express\package.json (
  echo Restoring dependencies...
  call npm.cmd ci --omit=dev --no-audit --no-fund
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
if not defined PORT set PORT=3000
echo PLAST 25 - http://localhost:%PORT%/
echo Leave this window open. Press Ctrl+C to stop the server.
start "" "http://localhost:%PORT%/"
node.exe server.js
if errorlevel 1 pause

