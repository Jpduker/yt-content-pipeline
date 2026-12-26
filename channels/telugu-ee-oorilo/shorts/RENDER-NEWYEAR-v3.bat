@echo off
title Kiraak Bommalu, New Year stories, version 3
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
set "K=%~dp0..\..\..\library\cartoon-shorts-kit\shorts\kiraak\render_kiraak.py"
echo.
echo   Version 3 of the three New Year stories: new people and places, all fixes from the review.
echo   Expect about 3 hours in all on the graphics card. Version 1 stays, version 3 lands next to it (-v2).
echo   Keep the charger plugged in and the lid open. Close games, browsers and Blender if you can.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 "%K%" te04 "%~dp02026-12-29-TE04-one-day\final" --quiet
if errorlevel 1 goto end
"%PY%" -X utf8 "%K%" te03 "%~dp02026-12-30-TE03-1159\final" --quiet
if errorlevel 1 goto end
"%PY%" -X utf8 "%K%" te02 "%~dp02026-12-31-TE02-one-minute\final" --quiet
if errorlevel 1 goto end
echo.
echo   All three are ready.
start "" "%~dp0"
:end
echo.
pause
