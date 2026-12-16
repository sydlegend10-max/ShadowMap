
@echo off
title SHADOWMAP - WEB INTELLIGENCE
cd /d "%~dp0"
color 0B

echo.
echo  ==========================================
echo             SHADOWMAP v1.0
echo         WEB INTELLIGENCE SYSTEM
echo  ==========================================
echo.

if not exist "venv\Scripts\python.exe" (
    echo [ERROR] Virtual environment missing.
    pause
    exit /b 1
)

echo [1/2] Checking dependencies...
venv\Scripts\python.exe -m pip install -r requirements.txt -q

echo [2/2] Launching ShadowMap...
echo.
echo Open http://127.0.0.1:8000
echo.

start "" http://127.0.0.1:8000

venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000

pause
