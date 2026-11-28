@echo off
REM BTI 3D: render one day's Shorts (1080x1920) + the BTI end card, ready to upload.
REM Usage: double-click and type the date, or:  render-day.bat 2026-12-01      (reads days\<date>.txt: "HHMM video_id" per line)
REM Output: final\<date>\<HHMM>_<id>.mp4  (story + 5.18 s iris end card, H.264 / AAC)
setlocal enabledelayedexpansion
set HERE=%~dp0
set DAY=%1
if "%DAY%"=="" set /p DAY=Date (YYYY-MM-DD): 
if not exist "%HERE%days\%DAY%.txt" ( echo No list for %DAY% in days\ & pause & exit /b 1 )
set KIT=%USERPROFILE%\Downloads\drive-download-20261128T114853Z-1-001
set WORK=%USERPROFILE%\bti3d-work
if not exist "%WORK%\package.json" (
  for /f "delims=" %%P in ('dir /s /b "%KIT%\package.json" ^| findstr /v node_modules') do set PKG=%%~dpP
  if not defined PKG ( echo Kit not found under %KIT% & pause & exit /b 1 )
  xcopy /e /i /q /y "!PKG!." "%WORK%" >nul
)
xcopy /e /i /q /y "%HERE%overlay" "%WORK%" >nul
cd /d "%WORK%"
if not exist node_modules\remotion call npm install --no-fund --no-audit || (pause & exit /b 1)
if not exist out mkdir out
set FINAL=%HERE%final\%DAY%
if not exist "%FINAL%" mkdir "%FINAL%"
REM ---- the end card is rendered once and reused ----
if not exist out\00_outro.mp4 (
  set VIDEO=00_outro
  call npx remotion render src/index.ts Video out\00_outro.mp4 --log=error || (pause & exit /b 1)
)
for /f "usebackq tokens=1,2" %%A in ("%HERE%days\%DAY%.txt") do call :one %%A %%B
echo.
echo All done. Files in %FINAL%
if not "%2"=="nopause" pause
exit /b 0

:one
echo.
echo === %1  %2 ===
if exist "%FINAL%\%1_%2.mp4" ( echo already done & exit /b 0 )
set VIDEO=%2
call npx tsx --tsconfig src/videos/%2/tsconfig.json src/engine/check/gates.ts > out\%2_gates.txt 2>&1
findstr /c:"GATES: PASS" out\%2_gates.txt >nul || ( echo GATES FAILED for %2 - see out\%2_gates.txt & exit /b 0 )
call npx remotion render src/index.ts Video out\%2.mp4 --log=error
call npx remotion ffmpeg -y -loglevel error -i out\%2.mp4 -i out\00_outro.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "%FINAL%\%1_%2.mp4"
if exist "%FINAL%\%1_%2.mp4" ( echo done: %1_%2.mp4 ) else ( echo FAILED: %2 )
exit /b 0
