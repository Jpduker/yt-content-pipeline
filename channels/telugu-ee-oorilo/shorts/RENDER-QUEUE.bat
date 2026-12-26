@echo off
title Kiraak Bommalu render queue
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
echo.
echo   Renders every film in queue.txt, one after the other, then waits for new ones.
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 "%~dp0..\..\..\library\cartoon-shorts-kit\shorts\kiraak\film_queue.py"
echo.
pause
