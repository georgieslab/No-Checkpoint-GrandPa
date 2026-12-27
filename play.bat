@echo off
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing dependencies...
  call npm.cmd install
)
echo Starting No Checkpoints, Grandpa...
call npm.cmd run dev -- --open
