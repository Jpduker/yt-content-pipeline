@echo off
title How Mine Salting Worked - recreated from the reference (kit cast + BTI cast)
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
echo.
echo   1. cartoon-shorts-kit cast   2. BTI cast, one after the other on the graphics card.
echo   Each comes out twice: our own words and the word-for-word script. Finished films go to FINISHED-SALTING.
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 render_salting.py %*
echo.
if /i not "%~1"=="--test" pause
