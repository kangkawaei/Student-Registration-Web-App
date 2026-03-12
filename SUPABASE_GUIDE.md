# Supabase Integration Guide
## ไกด์การเชื่อมต่อ Supabase

### Part 1: Supabase คืออะไร?
Supabase เป็นแพลตฟอร์ม Backend-as-a-Service (BaaS) ที่ให้:
- ✅ PostgreSQL Database (ฟรี 500MB)
- ✅ Authentication (การเข้าสู่ระบบ)
- ✅ Real-time Updates
- ✅ File Storage
- ✅ โดยไม่ต้องสร้าง Server เอง

### Part 2: สร้าง Supabase Project

#### ขั้นที่ 1: ไปที่ Supabase
1. เข้าไป https://supabase.com/
2. คลิก "Sign Up" → สร้างบัญชี
3. เลือก GitHub / Google เพื่อลงทะเบียน

#### ขั้นที่ 2: สร้าง New Project
1. ในหน้า Dashboard ให้คลิก "New Project"
2. ตั้งชื่อ Project: "student-registration"
3. ตั้ง Database Password: (จำให้ดี)
4. เลือก Region: ใกล้ที่ตั้งของคุณ (Southeast Asia)
5. ปล่อยให้เสร็จ (ใช้เวลา ~2 นาที)

### Part 3: ตั้งค่า Database

#### ขั้นที่ 1: สร้างตาราง
ไปที่ **SQL Editor** → **New Query** → อกัปยูก SQL นี้:

```sql
-- สร้างตาราง attendance
CREATE TABLE attendance (
  id BIGSERIAL PRIMARY KEY,
  student_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT DEFAULT 'เข้าเรียน',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- สร้าง Index เพื่อเร็ว
CREATE INDEX idx_attendance_student_id ON attendance(student_id);
CREATE INDEX idx_attendance_timestamp ON attendance(timestamp);

-- เปิดใช้ RLS (Row Level Security)
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- ทุกคนสามารถอ่าน
CREATE POLICY "allow_read" ON attendance FOR SELECT USING (true);

-- ทุกคนสามารถเพิ่ม
CREATE POLICY "allow_insert" ON attendance FOR INSERT WITH CHECK (true);

-- ทุกคนสามารถลบ
CREATE POLICY "allow_delete" ON attendance FOR DELETE USING (true);
```

#### ขั้นที่ 2: ดึง Connection Details
1. ไปที่ **Project Settings** (ไอคอนเฟือง)
2. คลิก **Database** → ดู **Connection String**
3. ดู **API** ที่อยู่ที่นี่
4. Copy **Project URL** และ **anon key** (Public API Key)

### Part 4: ใช้ Supabase ใน Python Backend

#### ขั้นที่ 1: ติดตั้ง Package
```bash
pip install supabase
```

#### ขั้นที่ 2: สร้าง .env File
สร้างไฟล์ `backend_python/.env`:
```
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_KEY=YOUR_ANON_KEY
```

#### ขั้นที่ 3: ปรับปรุง main.py
ตัวอย่างการใช้ Supabase แทน SQLite:

```python
from supabase import create_client, Client
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

# ตั้งค่า Supabase
url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(url, key)

# API Endpoint ใหม่
@app.post("/attendance", response_model=AttendanceResponse)
def create_attendance(attendance: AttendanceCreate):
    """บันทึกการลงชื่อใหม่ไป Supabase"""
    try:
        timestamp = datetime.now().isoformat()
        
        response = supabase.table("attendance").insert({
            "student_id": attendance.student_id,
            "name": attendance.name,
            "email": attendance.email,
            "timestamp": timestamp,
            "status": "เข้าเรียน"
        }).execute()
        
        record = response.data[0]
        return AttendanceResponse(
            id=record['id'],
            student_id=record['student_id'],
            name=record['name'],
            email=record['email'],
            timestamp=record['timestamp'],
            status=record['status']
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# ดึงข้อมูลทั้งหมด
@app.get("/attendance", response_model=List[AttendanceResponse])
def get_all_attendance():
    """ดึงข้อมูลการลงชื่อจาก Supabase"""
    try:
        response = supabase.table("attendance").select("*").order("timestamp", desc=True).execute()
        
        return [
            AttendanceResponse(
                id=row['id'],
                student_id=row['student_id'],
                name=row['name'],
                email=row['email'],
                timestamp=row['timestamp'],
                status=row['status']
            )
            for row in response.data
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")
```

### Part 5: ใช้ Supabase ใน React Frontend (optional)

#### ขั้นที่ 1: ติดตั้ง Library
```bash
npm install @supabase/supabase-js
```

#### ขั้นที่ 2: สร้าง Client
สร้างไฟล์ `src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
```

#### ขั้นที่ 3: สร้าง .env.local
```
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

### Part 6: Real-time Updates (Bonus)

Supabase ให้ฟีเจอร์ Real-time พร้อม:
```python
# Listen to changes
subscription = supabase.table("attendance").on_change("*").subscribe(
    lambda x: print(f"New data: {x}")
)
```

---

## 🎯 สรุปขั้นตอน:
1. ✅ สร้าง Supabase Account
2. ✅ สร้าง Project และ Table
3. ✅ ติดตั้ง Package: `pip install supabase`
4. ✅ ตั้ง Environment Variables
5. ✅ แก้ไข Backend จาก SQLite → Supabase
6. ✅ Restart Backend Server

## 📚 ลิงก์ที่เป็นประโยชน์:
- https://supabase.com/docs/guides/getting-started
- https://supabase.com/docs/reference/python
- https://supabase.com/docs/guides/auth
