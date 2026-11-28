@echo off
REM BTI 3D week 1 (2-8 Dec 2026): renders every day listed in days\ (skips files already in final\). Run it again any time; it resumes.
for %%F in ("%~dp0days\*.txt") do call "%~dp0render-day.bat" %%~nF nopause
echo.
echo Week done. Files are in %~dp0final\<date>\
pause
