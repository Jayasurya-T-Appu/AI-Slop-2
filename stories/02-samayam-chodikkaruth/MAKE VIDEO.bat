@echo off
chcp 65001 >nul
for %%I in ("%~dp0.") do set "STORY=%%~nxI"
title Make video: %STORY%
cd /d "%~dp0..\.."
if exist "tools\node\node.exe" set "PATH=%CD%\tools\node;%PATH%"
where node >nul 2>nul
if errorlevel 1 (echo Double-click "1 - SETUP (once)" in the main folder first. & pause & exit /b 1)
node scripts\make-video.mjs "%STORY%"
pause
