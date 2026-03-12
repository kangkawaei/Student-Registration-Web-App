# Backend Setup Guide

## ขั้นตอน Setup สำหรับคนใหม่

### 1. Clone Project
```bash
git clone <repository_url>
cd "Student Registration Web App/backend_python"
```

### 2. สร้าง Virtual Environment
```bash
python -m venv .venv
source .venv/bin/activate    # Linux/Mac
# หรือ
.venv\Scripts\activate        # Windows
```

### 3. ติดตั้ง Packages
```bash
pip install -r requirements.txt
```

### 4. ตั้งค่า Environment Variables
```bash
# Copy .env.example มาเป็น .env
cp .env.example .env

# แล้วเปิด .env แล้ว ใส่ Supabase Keys:
# SUPABASE_URL=https://YOUR_PROJECT.supabase.co
# SUPABASE_KEY=your_anon_key_here
```

### 5. ดึง Supabase Keys
1. ไป https://app.supabase.com
2. เลือก Project
3. ไป Settings → API
4. Copy "Project URL" และ "Anon Key" 
5. แปะเข้า .env ไฟล์

### 6. รัน Backend
```bash
python main.py
# Output: http://localhost:8000/
```

---

## 🔑 Key Points:
- ✅ `.env` ไม่มีใน Git (อยู่ใน .gitignore)
- ✅ `.env.example` มีในGit (Template ให้ดู)
- ✅ คนอื่นต้องสร้าง `.env` เอง
- ✅ Backend ต้อง Supabase Account เพื่อรับ Keys

---

## 🔐 Security:
- ❌ ไม่ Commit `.env` 
- ❌ ไม่ Commit Virtual Environment (`.venv/`)
- ✅ ใช้ `.gitignore` เพื่อ Ignore ไฟล์อันตราย
