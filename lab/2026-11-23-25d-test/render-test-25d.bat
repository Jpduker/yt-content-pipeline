@echo off
rem 2.5D diorama STYLE TEST (lab-25d, ~32 s, 9:16). Renders on this PC (GPU) and muxes the cloud mix. Output: final\2-5d-test-9x16.mp4
cd /d "%~dp0..\2026-11-09-growkaz-plugin-test\plugin\skills\make-2d-video\kit"
if not exist node_modules\@fontsource\permanent-marker call npm install --no-audit --no-fund
node render.mjs --project "%~dp0project" --workers 4 --format jpeg --preset veryfast --out "%~dp0project\build\video_silent.mp4"
ffmpeg -nostdin -v error -y -i "%~dp0project\build\video_silent.mp4" -i "%~dp0project\build\mix.flac" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "%~dp0final\2-5d-test-9x16.mp4"
echo DONE: %~dp0final\2-5d-test-9x16.mp4
pause
