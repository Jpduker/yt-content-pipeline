@echo off
REM BTI 3D: render a whole week, one day after another.   Usage: render-week.bat week-1
REM weeks\week-N.txt lists the dates (one per line). Safe to stop and re-run: finished Shorts are skipped.
setlocal
set HERE=%~dp0
set WK=%1
if "%WK%"=="" set /p WK=Week (week-1 .. week-4): 
if not exist "%HERE%weeks\%WK%.txt" ( echo No weeks\%WK%.txt & pause & exit /b 1 )
for /f "usebackq tokens=1" %%D in ("%HERE%weeks\%WK%.txt") do (
  if exist "%HERE%days\%%D.txt" ( call "%HERE%render-day.bat" %%D nopause ) else ( echo %%D: not packaged yet - skipped )
)
echo.
echo %WK% finished. Check final\ and each day's render-log.txt
pause
