@echo off
cd /d "%~dp0"
node server.cjs stop
if errorlevel 1 pause
