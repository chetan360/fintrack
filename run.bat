@echo off
title FinTrack Local Launcher
echo ===================================================
echo             Starting FinTrack in 1 Click
echo ===================================================

echo [1/2] Starting FastAPI Backend on http://localhost:8000 ...
start "FinTrack Backend (Port 8000)" cmd /k "cd /d "%~dp0backend" && .venv-local\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000"

echo [2/2] Starting React Vite Frontend on http://localhost:5173 ...
start "FinTrack Frontend (Port 5173)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Both servers are launching in separate windows!
echo - Frontend: http://localhost:5173
echo - Backend:  http://localhost:8000/docs
echo ===================================================
timeout /t 3 /nobreak >nul
start http://localhost:5173
