@echo off
rem The 4 late videos for the Zernio upload page. The 3 long-forms are the 23:xx renders that failed ONLY the ident-outro detail check (Windows emoji font for the thumbs-up and tick).
cd /d "%~dp0.."
set U=render\upload-week-2026-11-24-b
if not exist "%U%" mkdir "%U%"
copy /y "2026-11-29-wi20-power-a-day\final\_rejected\20261123-2318-what-if-you-gained-a-superpower-every-day-and-couldn-t-stop-1080p.mp4" "%U%\03-what-if-you-gained-a-superpower-every-day-and-couldn-t-stop-1080p.mp4"
copy /y "shorts\2026-12-01-o34-sunset-freeze\final\o34-sunset-freeze-9x16.mp4" "%U%\12-o34-sunset-freeze-9x16.mp4"
copy /y "2026-12-02-wi23-one-redo\final\_rejected\20261123-2350-what-if-you-could-redo-one-day-but-someone-remembered-1080p.mp4" "%U%\18-what-if-you-could-redo-one-day-but-someone-remembered-1080p.mp4"
copy /y "2026-12-05-wi26-other-yous\final\_rejected\20261124-0008-what-if-every-big-choice-created-another-you-1080p.mp4" "%U%\33-what-if-every-big-choice-created-another-you-1080p.mp4"
start "" "%U%"
pause
