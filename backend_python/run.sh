#!/bin/bash

echo "======================================"
echo "  ระบบลงชื่อนักเรียนนักศึกษา"
echo "  Backend Server (Linux/Mac)"
echo "======================================"
echo ""

echo "กำลังตรวจสอบ Python..."
if ! command -v python3 &> /dev/null; then
    echo "ERROR: ไม่พบ Python กรุณาติดตั้ง Python 3.8 ขึ้นไป"
    exit 1
fi

python3 --version
echo ""

echo "กำลังติดตั้ง dependencies..."
pip3 install -r requirements.txt

echo ""
echo "กำลังเริ่มต้น Server..."
echo "Server จะทำงานที่: http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo ""
echo "กด Ctrl+C เพื่อหยุด Server"
echo ""

python3 main.py
