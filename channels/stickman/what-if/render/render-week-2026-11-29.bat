@echo off
rem Between the Ifs: render the week 29 Nov - 5 Dec 2026 (style v3.3) on this PC (GPU). 35 videos. Leave the window open; re-run any time, finished videos are skipped.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-week.ps1" -List week-2026-11-29.txt
