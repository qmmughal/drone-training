@echo off
cd /d "%~dp0"
if not exist node_modules\three\build\three.module.js (
 call npm.cmd ci --ignore-scripts --no-audit --no-fund
 if errorlevel 1 goto failed
)
node server.cjs start --lan
if errorlevel 1 goto failed
if "%~1" NEQ "--test" start "" http://127.0.0.1:8766/
exit /b 0
:failed
if "%~1" NEQ "--test" pause
exit /b 1
