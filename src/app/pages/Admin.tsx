import { AttendanceList } from "../components/AttendanceList";
import { LayoutDashboard, Home as HomeIcon } from "lucide-react";

export function Admin() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="bg-slate-700 p-5 rounded-2xl">
                <LayoutDashboard className="w-14 h-14 text-white" />
              </div>
              <div>
                <h1 className="text-5xl font-bold text-gray-800">
                  หน้าผู้ดูแลระบบ
                </h1>
                <p className="text-2xl text-gray-600 mt-2">
                  ดูข้อมูลการลงชื่อทั้งหมด
                </p>
              </div>
            </div>
            <a
              href="/"
              className="flex items-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-2xl hover:bg-blue-700 transition-colors text-xl font-semibold"
            >
              <HomeIcon className="w-6 h-6" />
              กลับหน้าหลัก
            </a>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-3xl shadow-2xl p-10">
          <AttendanceList />
        </div>
      </div>
    </div>
  );
}
