@echo off
REM v2: fixes the stuck v1 run, then pushes. Runs git inside WSL Ubuntu-24.04.
wsl -d Ubuntu-24.04 -- sh "/mnt/c/Users/Vivek Sai/Downloads/YouTube/_incoming/apply-week-dec07-v2.sh"
pause
