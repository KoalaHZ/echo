@echo off
setlocal
cd /d "%~dp0"
set "PYTHON=%UserProfile%\AppData\Local\Programs\Python\Python314\python.exe"
if not exist "%PYTHON%" (
  echo Python 3.14 was not found. Use the Windows account that prepared Echo 1.0.19.
  pause
  exit /b 1
)
"%PYTHON%" -I -B -X utf8 "%~dp0sign_echo.py"
set "RC=%ERRORLEVEL%"
if not "%RC%"=="0" echo No new verified APK. Do not uninstall Echo.
pause
exit /b %RC%
