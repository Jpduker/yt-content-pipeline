@echo off
REM Tiny Worlds, Big Secrets - month 1: EVERY week in order (1, 2, 3, 4), Shorts then chapter, in this one window (GTX 1650).
REM Re-run any time: finished videos are skipped; weeks not delivered yet are skipped.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-month.ps1" -Weeks "1,2,3,4" %*
