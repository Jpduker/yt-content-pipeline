@echo off
title Kiraak Bommalu TE05
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
echo.
echo   Renders "The old umbrella", version 2 with the umbrella handed over in one shot (TE05, 48 seconds, 1080 x 1920) on the graphics card.
echo   The finished film goes to the "final" folder next to this file and opens by itself.
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 "%~dp0..\..\..\..\library\cartoon-shorts-kit\shorts\kiraak\render_kiraak.py" te05 "%~dp0final" %*
echo.
if /i not "%~1"=="--test" pause
