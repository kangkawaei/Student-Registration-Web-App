import { useState, useEffect } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Search, Download, Calendar, RefreshCw } from "lucide-react";
import { Button } from "./ui/button";
import { toast } from "sonner";

interface AttendanceRecord {
  id: number;
  student_id: string;
  name: string;
  email: string | null;
  timestamp: string;
  status: string;
}

export function AttendanceList() {
  const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ดึงข้อมูลจาก API
  const fetchAttendance = async () => {
    try {
      setIsRefreshing(true);
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/attendance`);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setAttendanceData(data);
      console.log("📊 ข้อมูลที่ดึงมา:", data);
    } catch (error) {
      console.error("❌ ดึงข้อมูลไม่สำเร็จ:", error);
      toast.error("ไม่สามารถดึงข้อมูลได้");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
    // รีเฟรชข้อมูลทุก 5 วินาที เพื่อให้เห็นข้อมูลใหม่ทันที
    const interval = setInterval(fetchAttendance, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredData = attendanceData.filter(
    (record) =>
      record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.student_id.includes(searchTerm)
  );

  const handleExport = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:8000";
      const response = await fetch(`${apiUrl}/export`);
      const data = await response.json();
      
      // สร้าง JSON file
      const jsonString = JSON.stringify(data.data, null, 2);
      const element = document.createElement("a");
      element.href = "data:text/json;charset=utf-8," + encodeURIComponent(jsonString);
      element.download = `attendance_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      
      toast.success("ส่งออกข้อมูลสำเร็จ!");
    } catch (error) {
      console.error("❌ ส่งออกไม่สำเร็จ:", error);
      toast.error("ไม่สามารถส่งออกข้อมูลได้");
    }
  };

  return (
    <div className="space-y-8">
      {/* Stats & Actions */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-blue-100 p-4 rounded-xl">
            <Calendar className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <p className="text-xl text-gray-600">จำนวนผู้ลงชื่อทั้งหมด</p>
            <p className="text-4xl font-bold text-gray-800">{attendanceData.length} คน</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={fetchAttendance}
            disabled={isRefreshing}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xl px-8 py-6 rounded-xl"
          >
            <RefreshCw className={`w-6 h-6 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            รีเฟรช
          </Button>
          <Button
            onClick={handleExport}
            className="bg-green-600 hover:bg-green-700 text-white text-xl px-8 py-6 rounded-xl"
          >
            <Download className="w-6 h-6 mr-2" />
            ส่งออกข้อมูล
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 w-7 h-7" />
        <Input
          type="text"
          placeholder="ค้นหาด้วยชื่อหรือรหัสนักเรียน..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-16 text-xl py-7 rounded-xl border-2"
        />
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-xl text-gray-500">กำลังโหลดข้อมูล...</p>
        </div>
      ) : (
        /* Table */
        <div className="border-2 border-gray-200 rounded-2xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead className="text-xl font-bold text-gray-800 py-5">ลำดับ</TableHead>
                <TableHead className="text-xl font-bold text-gray-800 py-5">รหัสนักเรียน</TableHead>
                <TableHead className="text-xl font-bold text-gray-800 py-5">ชื่อ-นามสกุล</TableHead>
                <TableHead className="text-xl font-bold text-gray-800 py-5">อีเมล</TableHead>
                <TableHead className="text-xl font-bold text-gray-800 py-5">เวลาลงชื่อ</TableHead>
                <TableHead className="text-xl font-bold text-gray-800 py-5">สถานะ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((record, index) => (
                  <TableRow key={record.id} className="hover:bg-gray-50">
                    <TableCell className="text-lg py-6">{index + 1}</TableCell>
                    <TableCell className="text-lg py-6 font-semibold">{record.student_id}</TableCell>
                    <TableCell className="text-lg py-6">{record.name}</TableCell>
                    <TableCell className="text-lg py-6 text-gray-600">{record.email || "-"}</TableCell>
                    <TableCell className="text-lg py-6 text-gray-600">
                      {new Date(record.timestamp).toLocaleString('th-TH')}
                    </TableCell>
                    <TableCell className="text-lg py-6">
                      <Badge className="bg-green-100 text-green-800 text-base px-4 py-2 rounded-lg">
                        {record.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-xl text-gray-500 py-12">
                    {attendanceData.length === 0 ? "ยังไม่มีข้อมูลลงชื่อ" : "ไม่พบข้อมูลตรงกับการค้นหา"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
