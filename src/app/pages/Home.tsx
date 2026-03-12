import { AttendanceForm } from "../components/AttendanceForm";
import { UserCheck } from "lucide-react";

export function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-600 p-6 rounded-full">
              <UserCheck className="w-16 h-16 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            ระบบลงชื่อเข้าเรียน
          </h1>
          <p className="text-2xl text-gray-600">
            กรุณากรอกข้อมูลเพื่อลงชื่อเข้าเรียน
          </p>
        </div>

        {/* Form Card */}
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-10">
            <AttendanceForm />
          </div>
        </div>

        {/* Admin Link */}
        <div className="text-center mt-8">
          <a
            href="/admin"
            className="text-xl text-blue-600 hover:text-blue-800 underline"
          >
            เข้าสู่หน้าผู้ดูแลระบบ
          </a>
        </div>
      </div>
    </div>
  );
}
