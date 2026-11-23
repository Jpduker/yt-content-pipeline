@echo off
rem Between the Ifs: A6 Amber Noir STYLE TEST - renders ONE Short (O34 sunset freeze, ~51 s) on this PC (GPU). Same gate as the week renders.
rem Output: channels\stickman\what-if\shorts\2026-12-01-o34-sunset-freeze\final\  (failures go to final\_rejected\)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-week.ps1" -List test-a6.txt
