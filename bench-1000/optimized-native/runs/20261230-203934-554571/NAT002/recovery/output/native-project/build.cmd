@echo off
setlocal
python -I -B -X utf8 "%~dp0build.py"
exit /b %errorlevel%
