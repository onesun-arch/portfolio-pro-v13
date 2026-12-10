@echo off
cd /d "%~dp0"
where python >nul 2>&1
if not errorlevel 1 goto python
where py >nul 2>&1
if not errorlevel 1 goto pylauncher
echo Python 3 is not installed or is not available in PATH.
goto end
:python
python news_alert.py --test
goto end
:pylauncher
py -3 news_alert.py --test
:end
pause
