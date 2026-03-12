import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

export function AttendanceForm() {
  const [formData, setFormData] = useState({
    studentId: "",
    name: "",
    email: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.studentId || !formData.name) {
      toast.error("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    setIsLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/attendance`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          student_id: formData.studentId,
          name: formData.name,
          email: formData.email || null,
        }),
      });

      if (!response.ok) {
        throw new Error("ส่งข้อมูลไม่สำเร็จ");
      }

      const data = await response.json();
      
      // แสดงข้อมูลที่บันทึกได้
      console.log("✅ ข้อมูลที่บันทึก:", data);
      
      toast.success("ลงชื่อสำเร็จ!", {
        description: `${formData.name} (ID: ${formData.studentId}) ได้บันทึกลงฐานข้อมูลแล้ว`,
        duration: 5000,
      });
      
      // Reset form
      setFormData({ studentId: "", name: "", email: "" });
    } catch (error) {
      console.error("❌ เกิดข้อผิดพลาด:", error);
      toast.error("เกิดข้อผิดพลาด", {
        description: "ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบ Backend Server",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Student ID */}
      <div className="space-y-3">
        <Label htmlFor="studentId" className="text-2xl font-semibold text-gray-700">
          รหัสนักเรียน / นักศึกษา *
        </Label>
        <Input
          id="studentId"
          type="text"
          value={formData.studentId}
          onChange={(e) =>
            setFormData({ ...formData, studentId: e.target.value })
          }
          placeholder="กรอกรหัสนักเรียน"
          className="text-2xl py-7 px-6 rounded-xl border-2 border-gray-300 focus:border-blue-500"
          required
        />
      </div>

      {/* Name */}
      <div className="space-y-3">
        <Label htmlFor="name" className="text-2xl font-semibold text-gray-700">
          ชื่อ-นามสกุล *
        </Label>
        <Input
          id="name"
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="กรอกชื่อ-นามสกุล"
          className="text-2xl py-7 px-6 rounded-xl border-2 border-gray-300 focus:border-blue-500"
          required
        />
      </div>

      {/* Email (Optional) */}
      <div className="space-y-3">
        <Label htmlFor="email" className="text-2xl font-semibold text-gray-700">
          อีเมล (ถ้ามี)
        </Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="example@email.com"
          className="text-2xl py-7 px-6 rounded-xl border-2 border-gray-300 focus:border-blue-500"
        />
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white text-2xl font-semibold py-8 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <CheckCircle2 className="w-8 h-8 mr-3" />
        {isLoading ? "กำลังบันทึก..." : "ยืนยันการลงชื่อ"}
      </Button>
    </form>
  );
}
