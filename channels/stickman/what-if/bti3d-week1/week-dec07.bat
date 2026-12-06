@echo off
REM BTI 3D, week of Mon 7 Dec - Sun 13 Dec 2026: double-click to render the week's 7 Shorts (1080x1920 + end card), unattended.
REM Run it again after any failure: finished Shorts are skipped, only missing ones render.
REM List: weeks\week-dec07.txt ("date HHMM video_id" per line).   Output: final\week-dec07\<date>_<HHMM>_<id>.mp4   Log: final\week-dec07\render-log.txt
REM Needs: Node.js 18+ and the animated-shorts-kit folder (set BTI_KIT to its path if it is not the default below).
REM One render window at a time (GPU memory): a second window stops itself.
setlocal
set "HERE=%~dp0"
set "WK=%~n0"
set "LIST=%HERE%weeks\%WK%.txt"
set "OUT=%HERE%final\%WK%"
set "LOG=%OUT%\render-log.txt"
set "KIT=%USERPROFILE%\Downloads\drive-download-20261128T114853Z-1-001"
if defined BTI_KIT set "KIT=%BTI_KIT%"
set "WORK=%USERPROFILE%\bti3d-work"
REM Frames rendered in parallel. 1 is the safe default (Milestone 1 note); try 2 on a strong GPU if 1 is too slow.
if not defined CONC set "CONC=1"
if not exist "%LIST%" (echo No list %LIST% & pause & exit /b 1)
if not exist "%OUT%" mkdir "%OUT%"
if not exist "%WORK%" mkdir "%WORK%"
2>nul (call :main 9>"%WORK%\render.lock") || (echo Another render window is already running. Close it first, or wait for it to finish. & pause & exit /b 1)
exit /b 0

:main
echo ==== %DATE% %TIME% %WK% ==== >> "%LOG%"
where node >nul 2>nul || (echo Node.js is not installed. Get the LTS from https://nodejs.org and run this again. & pause & exit /b 0)
if exist "%WORK%\package.json" goto havekit
set "PKG="
for /f "delims=" %%P in ('dir /s /b "%KIT%\package.json" 2^>nul ^| findstr /v node_modules') do set "PKG=%%~dpP"
if not defined PKG (echo Kit not found under %KIT%. Set BTI_KIT to the animated-shorts-kit folder and run again. & pause & exit /b 0)
echo Copying the kit to %WORK% ...
xcopy /e /i /q /y "%PKG%." "%WORK%" >nul
:havekit
echo Updating the engine and this week's Shorts ...
xcopy /e /i /q /y "%HERE%overlay" "%WORK%" >nul
cd /d "%WORK%"
if not exist node_modules\remotion (echo Installing packages, first run only, a few minutes ... & call npm install --no-fund --no-audit >> "%LOG%" 2>&1)
if not exist node_modules\remotion (echo npm install FAILED - send Claude the log: %LOG% & pause & exit /b 0)
if not exist out mkdir out

REM voice + music beds travel in git as small .ogg files (git ignores .wav): unpack them to public\<id>\*.wav once
for /d %%D in ("%WORK%\audio\*") do call :audio "%%~nxD"

if exist out\00_outro.mp4 goto haveoutro
echo Rendering the end card (once) ...
set "VIDEO=00_outro"
call npx remotion render src/index.ts Video out\00_outro.mp4 --concurrency=%CONC% --timeout=300000 >> "%LOG%" 2>&1
if not exist out\00_outro.mp4 (echo END CARD FAILED - send Claude the log: %LOG% & pause & exit /b 0)
:haveoutro

for /f "usebackq tokens=1,2,3" %%A in ("%LIST%") do call :one %%A %%B %%C
echo.
echo %WK% finished. Videos are in %OUT%
echo If any line above says FAILED, just run %WK%.bat again (or send Claude %LOG%).
pause
exit /b 0

:audio
set "ID=%~1"
if not exist "public\%ID%" mkdir "public\%ID%"
for %%N in (voice bed) do if exist "audio\%ID%\%%N.ogg" if not exist "public\%ID%\%%N.wav" call npx remotion ffmpeg -y -loglevel error -i "audio\%ID%\%%N.ogg" -ar 48000 "public\%ID%\%%N.wav" >> "%LOG%" 2>&1
exit /b 0

:one
if exist "%OUT%\%1_%2_%3.mp4" (echo %1 %2 %3 : already done & exit /b 0)
if not exist "src\videos\%3\story.ts" (echo %1 %2 %3 : FAILED, src\videos\%3 is missing - pull the repo again & exit /b 0)
if not exist "public\%3\voice.wav" (echo %1 %2 %3 : FAILED, no voice for %3 & exit /b 0)
echo %1 %2 %3 : rendering ... (started %TIME%)
echo ---- %1 %2 %3 %TIME% >> "%LOG%"
set "VIDEO=%3"
if exist out\%3.mp4 del out\%3.mp4
call npx remotion render src/index.ts Video out\%3.mp4 --concurrency=%CONC% --timeout=300000 >> "%LOG%" 2>&1
if not exist out\%3.mp4 (echo %1 %2 %3 : FAILED & exit /b 0)
if exist "%OUT%\tmp.mp4" del "%OUT%\tmp.mp4"
call npx remotion ffmpeg -y -loglevel error -i out\%3.mp4 -i out\00_outro.mp4 -filter_complex "[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "%OUT%\tmp.mp4" >> "%LOG%" 2>&1
if not exist "%OUT%\tmp.mp4" (echo %1 %2 %3 : FAILED at joining the end card & exit /b 0)
ren "%OUT%\tmp.mp4" "%1_%2_%3.mp4"
echo %1 %2 %3 : done (%TIME%)
exit /b 0
