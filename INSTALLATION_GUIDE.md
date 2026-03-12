# 📖 คู่มือการติดตั้งและใช้งาน - ระบบลงชื่อนักเรียนนักศึกษา

## 📦 ไฟล์ที่คุณจะได้รับ

```
project/
├── src/                          # Frontend (React + TypeScript)
│   └── app/
│       ├── App.tsx              # หน้าหลัก
│       ├── routes.tsx           # ตั้งค่า Routing
│       ├── pages/
│       │   ├── Home.tsx         # หน้าลงชื่อ (หน้าบ้าน)
│       │   └── Admin.tsx        # หน้าผู้ดูแลระบบ (หน้าหลังบ้าน)
│       └── components/
│           ├── AttendanceForm.tsx    # ฟอร์มลงชื่อ
│           └── AttendanceList.tsx    # ตารางแสดงข้อมูล
│
└── backend_python/               # Backend (Python FastAPI)
    ├── main.py                  # Backend API Server
    ├── requirements.txt         # Python packages
    ├── README.md               # คู่มือ Backend
    ├── .env.example            # ตัวอย่าง Environment Variables
    ├── run.bat                 # สคริปต์รัน (Windows)
    └── run.sh                  # สคริปต์รัน (Linux/Mac)
```

## 🚀 วิธีการติดตั้งและรัน

### ขั้นตอนที่ 1: รัน Frontend (หน้าเว็บ)

Frontend นี้ถูกสร้างบน Figma Make แล้ว คุณสามารถ:
1. **ทดสอบใน Figma Make**: ใช้งานได้ทันทีใน Figma Make
2. **Export โปรเจค**: คลิกปุ่ม Export ใน Figma Make เพื่อดาวน์โหลดโค้ดทั้งหมด

หากต้องการรันบนเครื่องตัวเอง:
```bash
# ติดตั้ง dependencies
npm install

# รัน development server
npm run dev
```

### ขั้นตอนที่ 2: รัน Backend (Python Server)

#### สำหรับ Windows:
1. เปิด Command Prompt หรือ PowerShell
2. ไปที่โฟลเดอร์ `backend_python`
   ```cmd
   cd backend_python
   ```
3. รันไฟล์ `run.bat`
   ```cmd
   run.bat
   ```

#### สำหรับ Linux/Mac:
1. เปิด Terminal
2. ไปที่โฟลเดอร์ `backend_python`
   ```bash
   cd backend_python
   ```
3. ให้สิทธิ์รันไฟล์
   ```bash
   chmod +x run.sh
   ```
4. รันไฟล์
   ```bash
   ./run.sh
   ```

#### หรือรันด้วยคำสั่งโดยตรง:
```bash
cd backend_python
pip install -r requirements.txt
python main.py
```

### ขั้นตอนที่ 3: เชื่อมต่อ Frontend กับ Backend

ตอนนี้ Frontend ใช้ข้อมูลจำลอง (mock data) อยู่ คุณต้องแก้ไขไฟล์เพื่อเชื่อมต่อกับ Backend:

#### แก้ไขไฟล์ `/src/app/components/AttendanceForm.tsx`:

ค้นหาฟังก์ชัน `handleSubmit` และแก้ไขเป็น:

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (formData.studentId && formData.name) {
    try {
      const response = await fetch('http://localhost:8000/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_id: formData.studentId,
          name: formData.name,
          email: formData.email || null
        })
      });

      if (response.ok) {
        toast.success("ลงชื่อสำเร็จ!", {
          description: `คุณ ${formData.name} ได้ลงชื่อเข้าเรียนเรียบร้อยแล้ว`,
          duration: 5000,
        });
        setFormData({ studentId: "", name: "", email: "" });
      } else {
        toast.error("เกิดข้อผิดพลาดในการลงชื่อ");
      }
    } catch (error) {
      toast.error("ไม่สามารถเชื่อมต่อกับ Server ได้");
    }
  } else {
    toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
  }
};
```

#### แก้ไขไฟล์ `/src/app/components/AttendanceList.tsx`:

เพิ่มการดึงข้อมูลจาก Backend:

```typescript
import { useState, useEffect } from "react";

export function AttendanceList() {
  const [searchTerm, setSearchTerm] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // ดึงข้อมูลจาก Backend
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await fetch('http://localhost:8000/attendance');
      const result = await response.json();
      setData(result);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      setLoading(false);
    }
  };

  const filteredData = data.filter(
    (record) =>
      record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.student_id.includes(searchTerm)
  );

  // ... ส่วนที่เหลือเหมือนเดิม แต่ใช้ data แทน mockAttendance
}
```

## 🌐 การเข้าใช้งาน

### Frontend (หน้าเว็บ):
- **หน้าลงชื่อ**: `http://localhost:5173` หรือตาม URL ใน Figma Make
- **หน้าผู้ดูแลระบบ**: `http://localhost:5173/admin`

### Backend (API):
- **API Server**: `http://localhost:8000`
- **API Documentation**: `http://localhost:8000/docs`
- **Alternative Docs**: `http://localhost:8000/redoc`

## 📊 ฐานข้อมูล

ระบบใช้ SQLite (`attendance.db`) ที่จะถูกสร้างอัตโนมัติในโฟลเดอร์ `backend_python`

ข้อมูลจะถูกเก็บในไฟล์นี้และคงอยู่แม้ปิด Server

## 🎯 คุณสมบัติหลัก

### หน้าบ้าน (Frontend):
- ✅ ฟอร์มลงชื่อที่ใหญ่และชัดเจน (เหมาะกับผู้สูงอายุ)
- ✅ แจ้งเตือนเมื่อลงชื่อสำเร็จ
- ✅ UI สวยงามด้วย Gradient และ Shadow

### หน้าหลังบ้าน (Admin):
- ✅ แสดงรายการผู้ลงชื่อทั้งหมด
- ✅ ค้นหาด้วยชื่อหรือรหัสนักเรียน
- ✅ แสดงจำนวนผู้ลงชื่อทั้งหมด
- ✅ ปุ่มส่งออกข้อมูล

### Backend (API):
- ✅ บันทึกการลงชื่อ
- ✅ ดูข้อมูลทั้งหมด
- ✅ ค้นหาข้อมูล
- ✅ ลบข้อมูล
- ✅ ดูสถิติ
- ✅ ส่งออกข้อมูล

## 🔧 การแก้ปัญหาที่พบบ่อย

### 1. CORS Error
หาก Frontend ไม่สามารถเรียก Backend API ได้ ให้ตรวจสอบ CORS settings ใน `main.py`:
```python
allow_origins=["http://localhost:5173", "http://localhost:3000"]
```

### 2. Port ซ้ำกัน
ถ้า Port 8000 ถูกใช้งานแล้ว:
```bash
uvicorn main:app --port 8080
```
แล้วอย่าลืมเปลี่ยน URL ใน Frontend เป็น `http://localhost:8080`

### 3. Python ไม่พบ
ตรวจสอบว่าติดตั้ง Python แล้ว:
```bash
python --version
# หรือ
python3 --version
```

### 4. pip ไม่พบ
ติดตั้ง pip:
```bash
python -m ensurepip --upgrade
```

## 📱 การใช้งานบนมือถือ

Frontend รองรับการใช้งานบนมือถือ (Responsive Design)
- ขนาดตัวอักษรและปุ่มจะปรับให้เหมาะสมกับหน้าจอ
- เหมาะสำหรับผู้สูงอายุที่ใช้แท็บเล็ต

## 🔒 ความปลอดภัย

สำหรับการใช้งานจริง (Production):
1. เพิ่มระบบ Login สำหรับหน้า Admin
2. ใช้ HTTPS
3. เปลี่ยนฐานข้อมูลเป็น PostgreSQL หรือ MySQL
4. เพิ่ม API Rate Limiting
5. ตั้งค่า CORS ให้เฉพาะ domain ที่ใช้จริง

## 📞 ต้องการความช่วยเหลือ?

- ดู API Documentation: `http://localhost:8000/docs`
- อ่าน Backend README: `backend_python/README.md`
- ตรวจสอบ Console Log ใน Browser Developer Tools (F12)

## 🎓 การพัฒนาต่อยอด

### เพิ่มฟีเจอร์:
- ระบบ Login สำหรับ Admin
- แก้ไขข้อมูลการลงชื่อ
- รายงานสถิติรายวัน/รายเดือน
- ส่งออกเป็น Excel/CSV
- แจ้งเตือนทาง Email
- ระบบสแกน QR Code

### เชื่อมต่อกับระบบอื่น:
- เชื่อมต่อกับระบบ LMS
- Sync ข้อมูลกับ Google Sheets
- Integration กับ LINE Notify

---

สร้างด้วย ❤️ สำหรับการลงชื่อที่ง่ายและสะดวก
