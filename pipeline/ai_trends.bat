@echo off
rem Daily AI trend report for the explainer channel (Task Scheduler runs this). Output: research\trends\<date>.md
wsl -d Ubuntu-24.04 --cd "/mnt/c/Users/Vivek Sai/Downloads/YouTube" python3 pipeline/ai_trends.py >> logs\ai_trends.log 2>&1
