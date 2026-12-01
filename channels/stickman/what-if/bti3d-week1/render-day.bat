@echo off
REM BTI 3D: render one day's Shorts (1080x1920) + the BTI end card, ready to upload.   (v3, 2026-12-01)
REM Usage: render-day.bat 2026-12-02            (reads days\<date>.txt: one "HHMM video_id" per line)
REM        render-day.bat 2026-12-02 nopause    (used by render-week.bat)
REM Output: final\<date>\<HHMM>_<id>.mp4  +  final\<date>\render-log.txt (everything Remotion printed, so Claude can read it)
REM v3 fixes: no silent skips (every step logged), 5-min frame timeout (heavy 3D frames timed out at the 30 s default),
REM           half the CPU cores (the laptop stays usable and Chrome does not run out of memory), resumes where it stopped,
REM           gates are NOT re-run here (every Short passes them in the cloud before it is packaged; add "gates" to re-check).
setlocal enabledelayedexpansion
set HERE=%~dp0
set DAY=%1
if "%DAY%"=="" set /p DAY=Date (YYYY-MM-DD): 
if not exist "%HERE%days\%DAY%.txt" ( echo No list for %DAY% in days\ & pause & exit /b 1 )
set KIT=%USERPROFILE%\Downloads\drive-download-20261128T114853Z-1-001
set WORK=%USERPROFILE%\bti3d-work
set FINAL=%HERE%final\%DAY%
if not exist "%FINAL%" mkdir "%FINAL%"
set LOG=%FINAL%\render-log.txt
echo ==== %DATE% %TIME%  render-day %DAY% ==== >> "%LOG%"
if not exist "%WORK%\package.json" (
  for /f "delims=" %%P in ('dir /s /b "%KIT%\package.json" ^| findstr /v node_modules') do set PKG=%%~dpP
  if not defined PKG ( echo Kit not found under %KIT% & echo Kit not found under %KIT% >> "%LOG%" & pause & exit /b 1 )
  xcopy /e /i /q /y "!PKG!." "%WORK%" >nul
)
REM always refresh the engine + stories from the repo (overlay = the latest committed version)
xcopy /e /i /q /y "%HERE%overlay" "%WORK%" >nul
cd /d "%WORK%"
if not exist node_modules\remotion ( echo installing packages ... & call npm install --no-fund --no-audit >> "%LOG%" 2>&1 || ( echo npm install failed - see %LOG% & pause & exit /b 1 ) )
if not exist out mkdir out
set R=--concurrency=50%% --timeout=300000 --log=info
if not exist out\00_outro.mp4 (
  echo rendering the end card once ...
  set VIDEO=00_outro
  call npx remotion render src/index.ts Video out\00_outro.mp4 %R% >> "%LOG%" 2>&1
  if not exist out\00_outro.mp4 ( echo END CARD FAILED - see %LOG% & pause & exit /b 1 )
)
set OK=0
set BAD=0
for /f "usebackq tokens=1,2" %%A in ("%HERE%days\%DAY%.txt") do call :one %%A %%B %3
echo.
echo %DAY%: !OK! done, !BAD! failed.  Files in %FINAL%
echo %DAY%: !OK! done, !BAD! failed >> "%LOG%"
if not "%2"=="nopause" pause
exit /b 0

:one
echo.
echo === %1  %2  (%TIME%) ===
echo === %1 %2 start %TIME% === >> "%LOG%"
if exist "%FINAL%\%1_%2.mp4" ( echo already done & set /a OK+=1 & exit /b 0 )
if not exist "src\videos\%2\timeline.ts" ( echo MISSING story %2 in overlay & echo MISSING story %2 >> "%LOG%" & set /a BAD+=1 & exit /b 0 )
set VIDEO=%2
if "%3"=="gates" (
  call npx tsx --tsconfig src/videos/%2/tsconfig.json src/engine/check/gates.ts > out\%2_gates.txt 2>&1
  type out\%2_gates.txt >> "%LOG%"
  findstr /c:"GATES: PASS" out\%2_gates.txt >nul || ( echo GATES FAILED for %2 & set /a BAD+=1 & exit /b 0 )
)
if exist out\%2.mp4 del out\%2.mp4
call npx remotion render src/index.ts Video out\%2.mp4 %R% >> "%LOG%" 2>&1
if not exist out\%2.mp4 ( echo RENDER FAILED: %2 - see %LOG% & set /a BAD+=1 & exit /b 0 )
call npx remotion ffmpeg -y -loglevel error -i out\%2.mp4 -i out\00_outro.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "%FINAL%\%1_%2.mp4" >> "%LOG%" 2>&1
if exist "%FINAL%\%1_%2.mp4" ( echo done: %1_%2.mp4 & echo done %1_%2 %TIME% >> "%LOG%" & set /a OK+=1 ) else ( echo JOIN FAILED: %2 & set /a BAD+=1 )
exit /b 0
