@echo off
title SpicyMeal ERP
cd /d "%~dp0"
echo.
echo  SpicyMeal ERP
echo  -------------
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo  Node.js is not installed yet. Installing it now - this happens only once...
  winget install -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
  if errorlevel 1 goto nonode
  set "PATH=%PATH%;%ProgramFiles%\nodejs"
)

node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 (
  echo  Your Node.js is too old. Updating it now...
  winget upgrade -e --id OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
  if errorlevel 1 goto nonode
)

echo  Starting... your browser will open in a few seconds.
echo  Keep this window open while you use the system. Close it to stop.
echo.
start "" cmd /c "timeout /t 3 >nul & start http://localhost:3000"
node --disable-warning=ExperimentalWarning src\server.js
echo.
echo  The system stopped. If you saw an error above, send a screenshot of this window.
pause
exit /b 0

:nonode
echo.
echo  Node.js could not be installed automatically.
echo  Please install the LTS version from https://nodejs.org and then double-click this file again.
pause
exit /b 1
