@echo off
title Be A Programmer - stopping
echo Stopping Be A Programmer (backend + frontend)...
powershell -NoProfile -ExecutionPolicy Bypass -Command ". 'F:\local-dev\lib.ps1'; Stop-Project 'beaprogrammer'"
echo Be A Programmer is stopped. Your data is safe in F:\be-a-programmer\backend\data.
timeout /t 5
