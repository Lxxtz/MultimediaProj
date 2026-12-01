@echo off
setlocal
cd /d "%~dp0"
if "%PORT%"=="" set PORT=3000

where node >nul 2>nul
if %errorlevel%==0 (
  echo Starting PageCraft with Node.js at http://localhost:%PORT% ...
  set HOST=0.0.0.0
  node server.js
  goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
  echo Starting PageCraft with Python Launcher at http://localhost:%PORT% ...
  py -m http.server %PORT% --bind 0.0.0.0
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  echo Starting PageCraft with Python at http://localhost:%PORT% ...
  python -m http.server %PORT% --bind 0.0.0.0
  goto :eof
)

echo Opening index.html directly in default browser...
start "" "%~dp0index.html"
