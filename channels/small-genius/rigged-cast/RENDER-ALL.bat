@echo off
title The Pink Prison Cell - both pipelines
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
echo.
echo   The Pink Prison Cell: the same film with both pipelines, one after the other.
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 render_all.py %*
echo.
if /i not "%~1"=="--test" pause
