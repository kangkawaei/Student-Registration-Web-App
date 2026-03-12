# ระบบ Backend สำหรับการลงชื่อนักเรียนนักศึกษา

Backend API สำหรับระบบลงชื่อ สร้างด้วย Python FastAPI และใช้ SQLite เป็นฐานข้อมูล

## 📋 ความต้องการระบบ

- Python 3.8 ขึ้นไป
- pip (Python package manager)

## 🚀 การติดตั้งและรัน

### 1. ติดตั้ง Python Packages

```bash
pip install -r requirements.txt
```

### 2. รัน Server

```bash
python main.py
```

หรือใช้ uvicorn โดยตรง:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Server จะทำงานที่: `http://localhost:8000`

### 3. ดู API Documentation

เปิดเบราว์เซอร์และไปที่:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 📡 API Endpoints

### 1. บันทึกการลงชื่อ
```
POST /attendance
Body: {
  "student_id": "6501001",
  "name": "สมชาย ใจดี",
  "email": "somchai@email.com"
}
```

### 2. ดูข้อมูลการลงชื่อทั้งหมด
```
GET /attendance
GET /attendance?search=สมชาย
```

### 3. ดูข้อมูลตาม ID
```
GET /attendance/{id}
```

### 4. ลบข้อมูล
```
DELETE /attendance/{id}
```

### 5. ดูสถิติ
```
GET /stats
```

### 6. ส่งออกข้อมูล
```
GET /export
```

## 💾 ฐานข้อมูล

ระบบใช้ SQLite (`attendance.db`) จะถูกสร้างอัตโนมัติเมื่อรันโปรแกรมครั้งแรก

### โครงสร้างตาราง `attendance`

| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary Key (Auto increment) |
| student_id | TEXT | รหัสนักเรียน/นักศึกษา |
| name | TEXT | ชื่อ-นามสกุล |
| email | TEXT | อีเมล (Optional) |
| timestamp | TEXT | วันเวลาที่ลงชื่อ |
| status | TEXT | สถานะ (ค่าเริ่มต้น: "เข้าเรียน") |

## 🔧 การเชื่อมต่อกับ Frontend

แก้ไขไฟล์ `/src/app/components/AttendanceForm.tsx` และ `/src/app/components/AttendanceList.tsx`

### ตัวอย่างการเรียก API ใน Frontend:

```typescript
// บันทึกการลงชื่อ
const response = await fetch('http://localhost:8000/attendance', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    student_id: formData.studentId,
    name: formData.name,
    email: formData.email
  })
});

// ดึงข้อมูลทั้งหมด
const response = await fetch('http://localhost:8000/attendance');
const data = await response.json();
```

## 🛠️ การปรับแต่ง

### เปลี่ยน Port
แก้ไขไฟล์ `main.py` บรรทัดสุดท้าย:
```python
uvicorn.run(app, host="0.0.0.0", port=8000)  # เปลี่ยน 8000 เป็น port ที่ต้องการ
```

### เปลี่ยนฐานข้อมูลเป็น MySQL/PostgreSQL
แก้ไขส่วน database connection ใน `main.py` และติดตั้ง driver ที่เหมาะสม:
- MySQL: `pip install mysql-connector-python`
- PostgreSQL: `pip install psycopg2-binary`

## 📊 ตัวอย่างการใช้งาน

### ทดสอบด้วย curl:

```bash
# บันทึกการลงชื่อ
curl -X POST "http://localhost:8000/attendance" \
  -H "Content-Type: application/json" \
  -d '{"student_id":"6501001","name":"สมชาย ใจดี","email":"somchai@email.com"}'

# ดูข้อมูลทั้งหมด
curl http://localhost:8000/attendance

# ค้นหา
curl http://localhost:8000/attendance?search=สมชาย

# ดูสถิติ
curl http://localhost:8000/stats
```

## 🔐 การรักษาความปลอดภัย (สำหรับ Production)

1. เพิ่ม Authentication (JWT Token)
2. ตั้งค่า CORS ให้เฉพาะเจาะจง
3. ใช้ HTTPS
4. เพิ่ม Rate Limiting
5. ใช้ฐานข้อมูลที่เหมาะสมกว่า SQLite (เช่น PostgreSQL)

## 📝 หมายเหตุ

- ไฟล์ `attendance.db` จะถูกสร้างในโฟลเดอร์เดียวกับ `main.py`
- ในการใช้งานจริง ควรใช้ environment variables สำหรับการตั้งค่า
- ควรเพิ่มระบบ logging เพื่อติดตามการทำงาน

## 🆘 การแก้ปัญหา

### ปัญหา: Port 8000 ถูกใช้งานแล้ว
```bash
# เปลี่ยนเป็น port อื่น
uvicorn main:app --port 8080
```

### ปัญหา: CORS Error
ตรวจสอบว่า `allow_origins` ใน CORS middleware ตรงกับ URL ของ Frontend

### ปัญหา: ติดตั้ง package ไม่สำเร็จ
```bash
# อัพเดท pip
python -m pip install --upgrade pip

# ติดตั้งใหม่
pip install -r requirements.txt --upgrade
```

## 📞 ติดต่อและสนับสนุน

หากมีคำถามหรือพบปัญหา สามารถแจ้งได้ที่:
- สร้าง Issue ใน Repository
- ติดต่อทีมพัฒนา

---

สร้างด้วย ❤️ โดยใช้ FastAPI
