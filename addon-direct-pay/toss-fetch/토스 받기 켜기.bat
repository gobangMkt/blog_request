@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo 처음 한 번 준비 중...
  call npm install --silent
)
title 블로그 토스 받기 - 켜짐 (이 창을 닫으면 멈춤)
node fetch.mjs run
pause
