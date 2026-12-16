@echo off
title The Ugliest House in the Harbor - three renders
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
echo.
echo   Same story, three pipelines, one after the other on the graphics card.
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 render_all.py %*
echo.
if /i not "%~1"=="--test" pause
