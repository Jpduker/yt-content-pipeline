@echo off
REM BTI 3D: double-click to render this week's Shorts (1080x1920 + end card).
REM Run it again after any failure: finished Shorts are skipped, only missing ones render.
REM The week comes from this file's name (week-1.bat reads weeks\week-1.txt: "date HHMM video_id" per line).
REM Output: final\<week>\<date>_<HHMM>_<id>.mp4      Log: final\<week>\render-log.txt
setlocal
set "HERE=%~dp0"
set "WK=%~n0"
set "LIST=%HERE%weeks\%WK%.txt"
set "OUT=%HERE%final\%WK%"
set "LOG=%OUT%\render-log.txt"
set "KIT=%USERPROFILE%\Downloads\drive-download-20261128T114853Z-1-001"
set "WORK=%USERPROFILE%\bti3d-work"
if not exist "%LIST%" (echo No list %LIST% & pause & exit /b 1)
if not exist "%OUT%" mkdir "%OUT%"
echo ==== %DATE% %TIME% %WK% ==== >> "%LOG%"

if exist "%WORK%\package.json" goto havekit
for /f "delims=" %%P in ('dir /s /b "%KIT%\package.json" ^| findstr /v node_modules') do set "PKG=%%~dpP"
if not defined PKG (echo Kit not found under %KIT% & pause & exit /b 1)
xcopy /e /i /q /y "%PKG%." "%WORK%" >nul
:havekit
xcopy /e /i /q /y "%HERE%overlay" "%WORK%" >nul
cd /d "%WORK%"
if not exist node_modules\remotion call npm install --no-fund --no-audit >> "%LOG%" 2>&1
if not exist out mkdir out

if exist out\00_outro.mp4 goto haveoutro
echo Rendering the end card (once) ...
set "VIDEO=00_outro"
call npx remotion render src/index.ts Video out\00_outro.mp4 --concurrency=4 --timeout=300000 >> "%LOG%" 2>&1
if not exist out\00_outro.mp4 (echo END CARD FAILED - send Claude the log: %LOG% & pause & exit /b 1)
:haveoutro

for /f "usebackq tokens=1,2,3" %%A in ("%LIST%") do call :one %%A %%B %%C
echo.
echo %WK% finished. Videos are in %OUT%
echo If any line above says FAILED, just run %WK%.bat again.
pause
exit /b 0

:one
if exist "%OUT%\%1_%2_%3.mp4" (echo %1 %2 %3 : already done & exit /b 0)
echo %1 %2 %3 : rendering ...
echo ---- %1 %2 %3 %TIME% >> "%LOG%"
set "VIDEO=%3"
if exist out\%3.mp4 del out\%3.mp4
call npx remotion render src/index.ts Video out\%3.mp4 --concurrency=4 --timeout=300000 >> "%LOG%" 2>&1
if not exist out\%3.mp4 (echo %1 %2 %3 : FAILED & exit /b 0)
if exist "%OUT%\tmp.mp4" del "%OUT%\tmp.mp4"
call npx remotion ffmpeg -y -loglevel error -i out\%3.mp4 -i out\00_outro.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "%OUT%\tmp.mp4" >> "%LOG%" 2>&1
if not exist "%OUT%\tmp.mp4" (echo %1 %2 %3 : FAILED at joining the end card & exit /b 0)
ren "%OUT%\tmp.mp4" "%1_%2_%3.mp4"
echo %1 %2 %3 : done
exit /b 0
