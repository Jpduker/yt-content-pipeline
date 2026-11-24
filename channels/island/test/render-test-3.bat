@echo off
REM The Keeper's Island: render TEST 3 (S21 t2: name cards by the head, centred plates, real music "Kayak" + real sea ambience, no beeps). About 6-8 minutes.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0render-test.ps1" -Force -Only s21-boat-nobody-t2 %*
