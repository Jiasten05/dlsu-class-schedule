@echo off
setlocal
cd /d "%~dp0"
title DLSU Class Schedule Generator

if not exist "%~dp0.setup-done" (
  echo Setting up Desktop shortcut for DLSU Class Schedule Generator...
  powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$ws = New-Object -ComObject WScript.Shell; $lnk = $ws.CreateShortcut([Environment]::GetFolderPath('Desktop') + '\DLSU Class Schedule.lnk'); $lnk.TargetPath = '%~f0'; $lnk.WorkingDirectory = '%~dp0'; $lnk.Description = 'DLSU Class Schedule Generator (Offline + Windows OCR)'; $lnk.Save()" >nul 2>&1
  if not errorlevel 1 (
    echo ok>"%~dp0.setup-done"
    echo Created Desktop shortcut: DLSU Class Schedule
  )
)

where node >nul 2>&1
if not errorlevel 1 (
  echo Starting DLSU Class Schedule Generator ^(Node.js + Windows Native OCR^)...
  node server.mjs --open
) else (
  echo Starting DLSU Class Schedule Generator ^(Built-in Windows PowerShell + Native OCR^)...
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0local-server.ps1" -Open
)

if errorlevel 1 pause
