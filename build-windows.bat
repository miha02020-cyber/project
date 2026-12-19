@echo off
title YALYNKA BROWSER - Windows Build
echo ==========================================
echo       YALYNKA BROWSER BUILD TOOL
echo ==========================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js LTS first.
  pause
  exit /b 1
)
call npm install
if errorlevel 1 (
  echo Dependency installation failed.
  pause
  exit /b 1
)
call npm run dist
if errorlevel 1 (
  echo Build failed. See the error above.
  pause
  exit /b 1
)
echo.
echo Done! Check the release folder for the installer.
pause
