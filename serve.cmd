@echo off
rem Starts the presentation server for phones and tablets on the same Wi-Fi (needs Node.js).
cd /d "%~dp0"
node serve.js 8000
pause
