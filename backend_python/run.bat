@echo off
echo ======================================
echo   ระบบลงชื่อนักเรียนนักศึกษา
echo   Backend Server (Windows)
echo ======================================
echo.

echo กำลังตรวจสอบ Python...
python --version
if errorlevel 1 (
    echo ERROR: ไม่พบ Python กรุณาติดตั้ง Python 3.8 ขึ้นไป
    pause
    exit /b 1
)

echo.
echo กำลังติดตั้ง dependencies...
pip install -r requirements.txt

echo.
echo กำลังเริ่มต้น Server...
echo Server จะทำงานที่: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
echo กด Ctrl+C เพื่อหยุด Server
echo.

python main.py

pause
