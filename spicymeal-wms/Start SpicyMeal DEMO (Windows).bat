@echo off
title SpicyMeal ERP - DEMO (sample data)
cd /d "%~dp0"
echo.
echo  SpicyMeal ERP - DEMO with sample data
echo  -------------------------------------
echo  Everything here is made-up TEST data. It is kept in its own folder (data\demo)
echo  and never mixes with your real data.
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

set "DB_FILE=%~dp0data\demo\wms.db"
set "PORT=3001"

if not exist "data\demo\wms.db" (
  echo  Loading the sample data - this happens only the first time...
  set "DEMO_LOGIN=1"
  node --disable-warning=ExperimentalWarning scripts\demo.js
  if errorlevel 1 goto demofail
)
set "DEMO_LOGIN="

echo.
if exist "data\demo\demo-logins.txt" type "data\demo\demo-logins.txt"
echo  (This list is also saved in data\demo\demo-logins.txt)
echo.
echo  To start the demo again from scratch, close this window, delete the folder
echo  data\demo and double-click this file again.
echo.
echo  Starting... your browser will open in a few seconds at http://127.0.0.1:3001
echo  Keep this window open while you look around. Close it to stop.
echo.
start "" cmd /c "timeout /t 3 >nul & start http://127.0.0.1:3001"
node --disable-warning=ExperimentalWarning src\server.js
echo.
echo  The demo stopped. If you saw an error above, send a screenshot of this window.
pause
exit /b 0

:demofail
del /q "data\demo\wms.db*" >nul 2>nul
echo.
echo  The sample data could not be loaded. Send a screenshot of this window.
pause
exit /b 1

:nonode
echo.
echo  Node.js could not be installed automatically.
echo  Please install the LTS version from https://nodejs.org and then double-click this file again.
pause
exit /b 1
