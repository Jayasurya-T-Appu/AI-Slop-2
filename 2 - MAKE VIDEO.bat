@echo off
chcp 65001 >nul
title Make video
cd /d "%~dp0"
if exist "tools\node\node.exe" set "PATH=%~dp0tools\node;%PATH%"
where node >nul 2>nul
if errorlevel 1 (echo Double-click "1 - SETUP (once)" first. & pause & exit /b 1)
node scripts\make-video.mjs %*
pause
