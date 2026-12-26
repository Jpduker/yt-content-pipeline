@echo off
title Kiraak Bommalu, waiting for version 3
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
"%PY%" -X utf8 "%~dp0wait_v3.py"
pause
