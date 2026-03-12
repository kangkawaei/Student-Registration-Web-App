"""
ระบบ Backend สำหรับการลงชื่อนักเรียนนักศึกษา
ใช้ FastAPI + Supabase
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional
from dotenv import load_dotenv
from supabase import create_client, Client
import os

# โหลด environment variables
load_dotenv()

app = FastAPI(title="ระบบลงชื่อนักเรียนนักศึกษา")

# ตั้งค่า CORS เพื่อให้ Frontend เรียกใช้ได้
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # ในการใช้งานจริง ควรระบุ domain ที่ชัดเจน
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ตั้งค่า Supabase
url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(url, key)

print(f"✅ Supabase Connected: {url}")

# Models
class AttendanceCreate(BaseModel):
    student_id: str
    name: str
    email: Optional[str] = None

class AttendanceResponse(BaseModel):
    id: int
    student_id: str
    name: str
    email: Optional[str]
    timestamp: str
    status: str

# API Endpoints

@app.get("/")
def read_root():
    """หน้าแรกของ API"""
    return {
        "message": "ระบบลงชื่อนักเรียนนักศึกษา API",
        "version": "1.0",
        "endpoints": {
            "POST /attendance": "บันทึกการลงชื่อ",
            "GET /attendance": "ดูข้อมูลการลงชื่อทั้งหมด",
            "GET /attendance/{id}": "ดูข้อมูลการลงชื่อตาม ID",
            "DELETE /attendance/{id}": "ลบข้อมูลการลงชื่อ",
            "GET /stats": "ดูสถิติการลงชื่อ"
        }
    }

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
        raise HTTPException(status_code=500, detail=f"เกิดข้อผิดพลาด: {str(e)}")

@app.get("/attendance", response_model=List[AttendanceResponse])
def get_all_attendance(search: Optional[str] = None):
    """ดูข้อมูลการลงชื่อทั้งหมด หรือค้นหาด้วยชื่อ/รหัสนักเรียน"""
    try:
        query = supabase.table("attendance").select("*").order("timestamp", desc=True)
        
        response = query.execute()
        
        data = response.data
        
        # ค้นหาใน Python หากมี search term
        if search:
            search_lower = search.lower()
            data = [
                row for row in data
                if search_lower in row['name'].lower() or search_lower in row['student_id'].lower()
            ]
        
        return [
            AttendanceResponse(
                id=row['id'],
                student_id=row['student_id'],
                name=row['name'],
                email=row['email'],
                timestamp=row['timestamp'],
                status=row['status']
            )
            for row in data
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"เกิดข้อผิดพลาด: {str(e)}")

@app.get("/attendance/{record_id}", response_model=AttendanceResponse)
def get_attendance_by_id(record_id: int):
    """ดูข้อมูลการลงชื่อตาม ID"""
    try:
        response = supabase.table("attendance").select("*").eq("id", record_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="ไม่พบข้อมูล")
        
        row = response.data[0]
        return AttendanceResponse(
            id=row['id'],
            student_id=row['student_id'],
            name=row['name'],
            email=row['email'],
            timestamp=row['timestamp'],
            status=row['status']
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"เกิดข้อผิดพลาด: {str(e)}")

@app.delete("/attendance/{record_id}")
def delete_attendance(record_id: int):
    """ลบข้อมูลการลงชื่อ"""
    try:
        response = supabase.table("attendance").delete().eq("id", record_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="ไม่พบข้อมูลที่ต้องการลบ")
        
        return {"message": "ลบข้อมูลสำเร็จ", "id": record_id}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"เกิดข้อผิดพลาด: {str(e)}")

@app.get("/stats")
def get_statistics():
    """ดูสถิติการลงชื่อ"""
    try:
        response = supabase.table("attendance").select("*").order("timestamp", desc=True).limit(5).execute()
        
        all_response = supabase.table("attendance").select("*", count="exact").execute()
        total = len(all_response.data) if all_response.data else 0
        
        # นับจำนวนวันนี้
        today = datetime.now().strftime("%Y-%m-%d")
        today_response = supabase.table("attendance").select("*").execute()
        today_count = sum(
            1 for row in today_response.data
            if row['timestamp'].startswith(today)
        ) if today_response.data else 0
        
        recent = response.data if response.data else []
        
        return {
            "total_records": total,
            "today_count": today_count,
            "recent_attendance": [
                {"student_id": r['student_id'], "name": r['name'], "timestamp": r['timestamp']}
                for r in recent
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"เกิดข้อผิดพลาด: {str(e)}")

@app.get("/export")
def export_data():
    """ส่งออกข้อมูลทั้งหมดเป็น JSON"""
    try:
        response = supabase.table("attendance").select("*").order("timestamp", desc=True).execute()
        
        data = [
            {
                "id": row['id'],
                "student_id": row['student_id'],
                "name": row['name'],
                "email": row['email'],
                "timestamp": row['timestamp'],
                "status": row['status']
            }
            for row in response.data
        ] if response.data else []
        
        return {"data": data, "total": len(data)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"เกิดข้อผิดพลาด: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    print("🚀 เริ่มต้น Server...")
    print("📝 API Documentation: http://localhost:8000/docs")
    uvicorn.run(app, host="0.0.0.0", port=8000)
