@echo off
REM BTI One Second 3D test reel: copies the kit + our overlay to a work folder, installs, checks the gates, renders.
REM Usage: double-click. Preview (540x960) by default; "render-preview.bat full" renders 1080x1920.
setlocal
set HERE=%~dp0
set KIT=%USERPROFILE%\Downloads\drive-download-20261128T114853Z-1-001
set WORK=%USERPROFILE%\storykit-work
if not exist "%WORK%\package.json" (
  for /f "delims=" %%P in ('dir /s /b "%KIT%\package.json" ^| findstr /v node_modules') do set PKG=%%~dpP
  if not defined PKG ( echo Kit not found under %KIT% & pause & exit /b 1 )
  xcopy /e /i /q /y "%PKG%." "%WORK%" >nul
)
xcopy /e /i /q /y "%HERE%overlay" "%WORK%" >nul
cd /d "%WORK%"
if not exist node_modules call npm install || (pause & exit /b 1)
set VIDEO=03_one_second
call npx tsx --tsconfig src/videos/03_one_second/tsconfig.json src/engine/check/gates.ts | findstr /b /c:"FAIL" /c:"GATES"
set COMP=Preview
if /i "%1"=="full" set COMP=Video
call npx remotion render src/index.ts %COMP% "%HERE%final\one-second-%COMP%.mp4" || (pause & exit /b 1)
echo Done: %HERE%final\one-second-%COMP%.mp4
pause
