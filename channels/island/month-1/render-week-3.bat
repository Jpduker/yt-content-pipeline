@echo off
REM Tiny Worlds, Big Secrets - The Keeper's Island - month 1, week 3: the week's Shorts, then its chapter (GTX 1650). Re-run any time; finished videos are skipped.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-month.ps1" -Week 3 %*
