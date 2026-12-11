@echo off
cd /d "%~dp0"
node server.cjs stop --lan
if errorlevel 1 pause
