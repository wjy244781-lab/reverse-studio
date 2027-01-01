@echo off
setlocal EnableDelayedExpansion
set "STUDIO_LAUNCH_PARENT=!cmdcmdline!"
setlocal DisableDelayedExpansion
pushd "%~dp0" || exit /b 1
python -I -S -c "import sys; sys.exit(sys.version_info < (3,10))" >nul 2>nul
if not errorlevel 1 goto python
py -3 -I -S -c "import sys; sys.exit(sys.version_info < (3,10))" >nul 2>nul
if not errorlevel 1 goto py
echo Python 3.10+ is required. See RUN.md. 1>&2
popd
exit /b 127
:python
python -I -B -S -X utf8 .studio\launch.py run %*
goto finish
:py
py -3 -I -B -S -X utf8 .studio\launch.py run %*
:finish
set "launch_exit=%ERRORLEVEL%"
popd
exit /b %launch_exit%
