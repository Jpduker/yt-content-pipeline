@echo off
REM Tiny Worlds, Big Secrets - month 1, week 4 only: its Shorts, then its chapter (GTX 1650). Re-run any time; finished videos are skipped.
REM Run ONE render at a time (render-month.bat does every week in order).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-month.ps1" -Weeks 4 %*
