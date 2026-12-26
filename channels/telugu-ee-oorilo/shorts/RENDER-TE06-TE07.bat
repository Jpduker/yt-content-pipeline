@echo off
title Kiraak Bommalu, 27 and 28 December
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
set "K=%~dp0..\..\..\library\cartoon-shorts-kit\shorts\kiraak\render_kiraak.py"
echo.
echo   Renders The last bus (TE06, for 27 December), then The retired hero (TE07, for 28 December).
echo   Expect about one and a half to two hours in all on the graphics card. Each film lands in its own "final" folder.
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 "%K%" te06 "%~dp02026-12-27-TE06-last-bus\final" --quiet
if errorlevel 1 goto end
"%PY%" -X utf8 "%K%" te07 "%~dp02026-12-28-TE07-retired-hero\final" --quiet
if errorlevel 1 goto end
echo.
echo   Both are ready.
start "" "%~dp0"
:end
echo.
pause
