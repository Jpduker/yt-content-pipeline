@echo off
title Kiraak Bommalu TE05
cd /d "%~dp0"
set "PY=%LOCALAPPDATA%\Programs\Python\Python311\python.exe"
if not exist "%PY%" set "PY=python"
echo.
echo   Run RENDER.bat first. This one renders the SAME film with all 35 look keywords switched off,
echo   then puts both next to each other: left without, right with the keywords.
echo   Result: TE05-old-umbrella-v2-before-and-after.mp4 in the "final" folder.
echo   You can close this window at any time and double-click again later: it carries on.
echo.
"%PY%" -X utf8 "%~dp0..\..\..\..\library\cartoon-shorts-kit\shorts\kiraak\render_kiraak.py" te05 "%~dp0final" --before
echo.
pause
