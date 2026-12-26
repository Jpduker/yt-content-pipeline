@echo off
title Telugu Short 1, version 2: the town where only love lets you scold
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
echo.
echo   Renders version 2 of the first Telugu Short (83 seconds, 1080 x 1920) on the graphics card.
echo   Version 1 stays where it is. The first 4 seconds tell you how long the whole film will take.
echo   The finished film goes to the "final" folder next to this file and opens by itself.
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 "%~dp0..\..\..\..\library\cartoon-shorts-kit\shorts\tittu\render_tittu.py" "%~dp0final" %*
echo.
if /i not "%~1"=="--test" pause
