#!/usr/bin/env python3
"""
Script สำหรับสร้าง table ใน Supabase โดยอัตโนมัติ
"""

import os
import sys
import requests
from dotenv import load_dotenv
from supabase import create_client

# โหลด environment variables
load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")

if not url or not key:
    print("❌ ต้องตั้ง SUPABASE_URL และ SUPABASE_KEY ใน .env")
    sys.exit(1)

# ตรวจสอบ table ก่อน
supabase = create_client(url, key)

try:
    print("🔍 ตรวจสอบ table 'attendance'...")
    response = supabase.table("attendance").select("*").limit(1).execute()
    print("✅ Table 'attendance' มีอยู่แล้ว!")
    sys.exit(0)
    
except Exception as e:
    print(f"ℹ️  Table ยังไม่มี กำลังสร้าง...")

# ถ้าไม่มี สร้าง table
print("📝 สร้าง table ใน Supabase...")

sql_queries = [
    # สร้าง table
    """CREATE TABLE IF NOT EXISTS attendance (
        id BIGSERIAL PRIMARY KEY,
        student_id TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        status TEXT DEFAULT 'เข้าเรียน',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    )""",
    
    # สร้าง Index
    "CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id)",
    "CREATE INDEX IF NOT EXISTS idx_attendance_timestamp ON attendance(timestamp)",
    
    # เปิด RLS
    "ALTER TABLE attendance ENABLE ROW LEVEL SECURITY",
    
    # Policies
    "DROP POLICY IF EXISTS allow_read ON attendance",
    "CREATE POLICY allow_read ON attendance FOR SELECT USING (true)",
    
    "DROP POLICY IF EXISTS allow_insert ON attendance",
    "CREATE POLICY allow_insert ON attendance FOR INSERT WITH CHECK (true)",
    
    "DROP POLICY IF EXISTS allow_update ON attendance",
    "CREATE POLICY allow_update ON attendance FOR UPDATE USING (true)",
    
    "DROP POLICY IF EXISTS allow_delete ON attendance",
    "CREATE POLICY allow_delete ON attendance FOR DELETE USING (true)",
]

# ใช้ Supabase REST API เพื่อรัน SQL
headers = {
    "apikey": key,
    "Authorization": f"Bearer {key}",
    "Content-Type": "application/json"
}

for i, query in enumerate(sql_queries, 1):
    try:
        # ใช้ RPC function เพื่อรัน SQL
        response = requests.post(
            f"{url}/rest/v1/rpc/exec_sql",
            headers=headers,
            json={"query": query},
            timeout=10
        )
        
        if response.status_code not in [200, 201]:
            # ถ้า RPC ไม่มี ลองใช้วิธีอื่น - สร้างสัน table ผ่าน REST API
            if "cannot find" in response.text.lower() or "does not exist" in response.text.lower():
                continue
            print(f"⚠️  Query {i}: {response.text[:100]}")
        else:
            print(f"✅ Query {i} สำเร็จ")
            
    except Exception as e:
        print(f"❌ Query {i} ล้มเหลว: {str(e)}")

# ตรวจสอบอีกครั้ง
print("\n🔄 ตรวจสอบการสร้าง table...")
import time
time.sleep(1)

try:
    response = supabase.table("attendance").select("*").limit(1).execute()
    print("✅ Table 'attendance' สร้างสำเร็จ!")
    print("🎉 พร้อมให้ใช้งาน!")
except Exception as e:
    print(f"⚠️  Table อาจยังไม่พร้อม: {str(e)}")
    print("\nลองสร้างเอง ที่ SQL Editor:")
    
    sql = """
CREATE TABLE IF NOT EXISTS attendance (
  id BIGSERIAL PRIMARY KEY,
  student_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status TEXT DEFAULT 'เข้าเรียน',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_timestamp ON attendance(timestamp);

ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY allow_read ON attendance FOR SELECT USING (true);
CREATE POLICY allow_insert ON attendance FOR INSERT WITH CHECK (true);
CREATE POLICY allow_update ON attendance FOR UPDATE USING (true);
CREATE POLICY allow_delete ON attendance FOR DELETE USING (true);
    """
    
    print(sql)
