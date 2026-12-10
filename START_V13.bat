@echo off
cd /d "%~dp0"
where python >nul 2>&1
if not errorlevel 1 goto python
where py >nul 2>&1
if not errorlevel 1 goto pylauncher
echo Python 3 is not installed or is not available in PATH.
echo Install Python 3, then run START_V13.bat again.
goto end
:python
python launch.py
goto end
:pylauncher
py -3 launch.py
:end
pause
