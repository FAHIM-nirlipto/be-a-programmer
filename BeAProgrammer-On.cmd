@echo off
title Be A Programmer - starting
echo Starting Be A Programmer (backend + frontend). First start can take 1-3 minutes...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "F:\local-dev\start-beaprogrammer.ps1"
echo.
echo Done. Be A Programmer keeps running after this window closes. Use BeAProgrammer-Off.cmd to stop it.
timeout /t 10
