@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo 처음 한 번 준비 중...
  call npm install --silent
)
title 블로그 토스 받기 - 로그인
node fetch.mjs login
echo.
echo 끝나면 「토스 받기 켜기.bat」을 실행해 두세요.
pause
