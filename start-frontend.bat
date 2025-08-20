@echo off
setlocal EnableExtensions
set "EXITCODE=1"
title Lohas Learning Companion - Frontend Starter

echo [START] Preparing environment...
echo [STEP] Init variables

rem Use script directory as project root (no hardcoded paths)
set "ROOT=%~dp0"
set "NODE_DIR=%ROOT%node-v20.15.1-win-x64"
set "FRONTEND_DIR=%ROOT%frontend"
set "BACKEND_DIR=%ROOT%backend"
set "BACKEND_ENTRY=%BACKEND_DIR%\server.js"
set "HEALTH_URL=http://localhost:3001/health"
set "CURL=curl.exe"

if not exist "%FRONTEND_DIR%" (
	echo [ERROR] Frontend folder not found: "%FRONTEND_DIR%"
	goto :END
)

rem Prefer bundled Node/npm (no install, no admin)
set "NPM=npm"
if exist "%NODE_DIR%\node.exe" (
	set "PATH=%NODE_DIR%;%PATH%"
	if exist "%NODE_DIR%\npm.cmd" set "NPM=%NODE_DIR%\npm.cmd"
)

rem Check Node & npm availability
echo [STEP] Check Node
node --version >nul 2>&1
if errorlevel 1 (
	echo [ERROR] Node.js not found. Keep folder "node-v20.15.1-win-x64" or install Node 20+.
	goto :END
)
echo [STEP] Check npm
call "%NPM%" --version >nul 2>&1
if errorlevel 1 (
	echo [ERROR] npm not found. Ensure npm is available.
	goto :END
)

echo [INFO] Node.js version:
node --version
echo [INFO] npm version:
call "%NPM%" --version

rem Ensure backend is running (auto-start if down)
echo [STEP] Check backend health
"%CURL%" -s -f -m 2 "%HEALTH_URL%" >nul 2>&1
if errorlevel 1 (
	if exist "%BACKEND_ENTRY%" (
		echo [START] Starting backend server...
		start "backend" /B "%NODE_DIR%\node.exe" "%BACKEND_ENTRY%"
	) else (
		echo [WARN] Backend entry not found at: "%BACKEND_ENTRY%"
	)
)

rem Wait for backend to become healthy (max ~20s)
set "BACKEND_UP="
for /l %%i in (1,1,20) do (
	"%CURL%" -s -f -m 2 "%HEALTH_URL%" >nul 2>&1
	if not errorlevel 1 (
		set "BACKEND_UP=1"
		echo [OK] Backend is up.
		goto :AFTER_BACKEND_WAIT
	)
	echo [WAIT] Waiting backend... (%%i/20)
	ping -n 2 127.0.0.1 >nul
)
:AFTER_BACKEND_WAIT
if not defined BACKEND_UP echo [WARN] Backend did not respond to health check. Frontend may fail to call APIs.

echo [STEP] Enter frontend dir
pushd "%FRONTEND_DIR%" >nul

rem Auto-install dependencies on first run
if not exist "node_modules" (
	echo [INSTALL] Running npm install...
	call "%NPM%" install
	if errorlevel 1 (
		echo [ERROR] Dependency install failed.
		popd >nul
		goto :END
	)
)

echo [RUN] Starting dev server (Ctrl+C to stop)...
call "%NPM%" run dev
set "EXITCODE=%ERRORLEVEL%"

echo [STEP] Leave frontend dir
popd >nul

if not "%EXITCODE%"=="0" (
	echo [ERROR] Dev server exited. Code: %EXITCODE%
) else (
	echo [DONE] Dev server exited.
)

:END
echo.
echo Press any key to close...
pause >nul
endlocal & exit /b %EXITCODE%
