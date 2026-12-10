@echo off
cd /d "%~dp0"
where python >nul 2>&1
if not errorlevel 1 goto python
where py >nul 2>&1
if not errorlevel 1 goto pylauncher
echo Python 3 is not installed or is not available in PATH.
echo Install Python 3, then run START_NEWS_ALERT.bat again.
goto end
:python
python news_alert.py --loop
goto end
:pylauncher
py -3 news_alert.py --loop
:end
pause
