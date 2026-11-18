@echo off
REM The Keeper's Island: render TEST 2 (S21 "The boat that belonged to nobody", camera library: wider shots, world visible, captions without shade). About 6-8 minutes.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-test.ps1" -Force -Only s21 %*
