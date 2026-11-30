@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo 처음 한 번 준비 중...
  call npm install --silent
)
title 블로그 토스 받기 (이 창을 닫으면 꺼짐)
start http://localhost:3170
node server.mjs
pause
