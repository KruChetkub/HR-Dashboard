import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Calendar, 
  Filter, 
  Search,
  PieChart,
  BarChart2,
  FileText,
  Clock,
  RefreshCw,
  Loader2,
  AlertCircle,
  UserCheck,
  CalendarRange,
  PlusCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

import Card from './components/ui/Card';
import StatCard from './components/ui/StatCard';
import SimpleBarChart from './components/charts/SimpleBarChart';
import SimpleDonutChart from './components/charts/SimpleDonutChart';
import AddDataForm from './components/forms/AddDataForm';

const GOOGLE_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRdScewUFA1jJGqWjsTwGJl1jgz6k0s3gWtKpKcZXWTaN1Yj5TrWzfTKO7PCUuOw42_C4H2nzd6_wK4/pub?output=csv';

const App = () => {
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'add'
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  
  const [filters, setFilters] = useState({
    name: '',
    group: 'all',
    year: 'all',
    activityType: 'all',
    courseName: '' 
  });

  // --- Parser Logic ---
  const parseCSV = (csvText) => {
    try {
      const lines = csvText.trim().split(/\r\n|\n/);
      
      const parsed = lines.slice(1).map((line, idx) => {
        const parts = line.split(','); 
        
        const firstName = parts[1] || '';
        const lastName = parts[2] || '';
        const fullName = `${firstName} ${lastName}`.trim();

        if (!firstName || firstName === 'ชื่อ-สกุล') return null;

        return {
          id: idx,
          no: parts[0],
          name: fullName,
          position: parts[3]?.trim(),
          group: parts[4]?.trim() || 'ไม่ระบุ',
          course: parts[5]?.trim(),
          meeting: parts[6]?.trim(),
          budget: parts[7],
          duration: parts[8]?.trim(),
          year: parts[9]?.trim() || 'ไม่ระบุปี' 
        };
      }).filter(item => item && item.name);
      
      setRawData(parsed);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("CSV Parse Error:", err);
      setError("เกิดข้อผิดพลาดในการแปลงข้อมูล CSV");
    }
  };

  const fetchSheetData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(GOOGLE_SHEET_CSV_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const text = await response.text();
      parseCSV(text);
    } catch (err) {
      setError(`ไม่สามารถดึงข้อมูลได้: ${err.message}. กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ต`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSheetData();
  }, []);

  // --- Filtering Logic ---
  const uniqueGroups = useMemo(() => ['all', ...new Set(rawData.map(d => d.group).filter(Boolean))], [rawData]);
  const uniqueYears = useMemo(() => {
    const years = new Set(rawData.map(d => d.year).filter(y => y && y !== 'ไม่ระบุปี'));
    const sortedYears = Array.from(years).sort().reverse();
    return ['all', ...sortedYears, 'ไม่ระบุปี'];
  }, [rawData]);

  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      const matchName = item.name.toLowerCase().includes(filters.name.toLowerCase());
      const matchGroup = filters.group === 'all' || item.group === filters.group;
      const matchYear = filters.year === 'all' || item.year === filters.year;
      
      let matchType = true;
      if (filters.activityType === 'course') matchType = !!item.course;
      if (filters.activityType === 'meeting') matchType = !!item.meeting;

      const matchCourse = filters.courseName === '' || 
        (item.course && item.course.toLowerCase().includes(filters.courseName.toLowerCase())) ||
        (item.meeting && item.meeting.toLowerCase().includes(filters.courseName.toLowerCase()));

      return matchName && matchGroup && matchYear && matchType && matchCourse;
    });
  }, [rawData, filters]);

  // --- Pagination Logic ---
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, rawData]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredData.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredData, currentPage]);

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);

  const getPageNumbers = () => {
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + 4);
    if (endPage - startPage < 4) {
      startPage = Math.max(1, endPage - 4);
    }
    const pages = [];
    for (let p = startPage; p <= endPage; p++) {
      pages.push(p);
    }
    return pages;
  };

  // --- Stats Calculation ---
  const stats = useMemo(() => {
    const totalRecords = filteredData.filter(d => d.course || d.meeting).length;
    const uniquePeopleCount = new Set(filteredData.map(d => d.name)).size;
    const trainingCount = filteredData.filter(d => d.course).length;
    const meetingCount = filteredData.filter(d => d.meeting).length;
    
    const groupDist = {};
    filteredData.forEach(d => {
      if (d.group && (d.course || d.meeting)) {
        groupDist[d.group] = (groupDist[d.group] || 0) + 1;
      }
    });
    const barData = Object.keys(groupDist).map(key => ({ label: key, count: groupDist[key] }));

    const pieData = [
      { label: 'อบรม', value: trainingCount, color: '#3B82F6' },
      { label: 'ประชุม/ดูงาน', value: meetingCount, color: '#10B981' },
      { label: 'ไม่ได้ระบุ', value: totalRecords - (trainingCount + meetingCount), color: '#E2E8F0' }
    ].filter(d => d.value > 0);

    return { totalRecords, uniquePeopleCount, trainingCount, meetingCount, barData, pieData };
  }, [filteredData]);

  // --- UI Render ---

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
      
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex-shrink-0 flex flex-col h-full overflow-y-auto custom-scrollbar z-20 shadow-lg md:shadow-none">
        <div className="p-6 border-b border-slate-100">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
            <LayoutDashboard className="text-blue-600" />
            HR Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">ระบบติดตามบุคลากรอบรม</p>
        </div>

        <div className="p-4 space-y-2">
            <button 
                onClick={() => setCurrentView('dashboard')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${currentView === 'dashboard' ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <PieChart size={18} /> ภาพรวมข้อมูล
            </button>
            <button 
                onClick={() => setCurrentView('add')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${currentView === 'add' ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50'}`}
            >
                <PlusCircle size={18} /> บันทึกข้อมูล
            </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
           {currentView === 'dashboard' && (
            <>
              {/* Data Update Actions */}
              <div className="space-y-3">
                <button 
                    onClick={fetchSheetData}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 py-2 px-4 rounded-lg transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed font-medium text-sm"
                >
                  {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
                  {loading ? 'กำลังโหลด...' : 'รีเฟรชข้อมูล'}
                </button>
              </div>
                
              {error && (
                <div className="p-3 bg-red-50 text-red-600 text-xs rounded-lg flex items-start gap-2">
                  <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Filters */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-slate-800 font-semibold pb-2">
                  <Filter size={18} /> ตัวกรองข้อมูล
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">ปีงบประมาณ</label>
                  <div className="relative">
                    <CalendarRange className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                    <select 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      value={filters.year}
                      onChange={(e) => setFilters({...filters, year: e.target.value})}
                    >
                      <option value="all">ทุกปีงบประมาณ</option>
                      {uniqueYears.filter(y => y !== 'all').map(y => (
                        <option key={y} value={y}>ปี {y}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">ค้นหาชื่อ-สกุล</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                    <input 
                      type="text"
                      placeholder="พิมพ์ชื่อ..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      value={filters.name}
                      onChange={(e) => setFilters({...filters, name: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">ค้นหาหลักสูตร/หัวข้อ</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                    <input 
                      type="text"
                      placeholder="พิมพ์ชื่อหลักสูตร..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      value={filters.courseName}
                      onChange={(e) => setFilters({...filters, courseName: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">กลุ่มงาน</label>
                  <select 
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    value={filters.group}
                    onChange={(e) => setFilters({...filters, group: e.target.value})}
                  >
                    <option value="all">ทั้งหมด</option>
                    {uniqueGroups.filter(g => g !== 'all').map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-500">ประเภทกิจกรรม</label>
                  <div className="relative">
                    <BookOpen className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
                    <select 
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      value={filters.activityType}
                      onChange={(e) => setFilters({...filters, activityType: e.target.value})}
                    >
                      <option value="all">ทั้งหมด</option>
                      <option value="course">หลักสูตรอบรม</option>
                      <option value="meeting">ประชุม/ดูงาน</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
           )}
        </div>
        
        <div className="p-4 text-xs text-center text-slate-400 border-t border-slate-100 bg-slate-50">
          Last Updated: {lastUpdated ? lastUpdated.toLocaleTimeString('th-TH') : '-'}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-slate-50">
        
        {/* Header */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center shadow-sm z-10 sticky top-0">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
                {currentView === 'dashboard' ? 'ภาพรวมการพัฒนาบุคลากร' : 'บันทึกข้อมูลกิจกรรม'}
            </h2>
            {currentView === 'dashboard' && (
                <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-slate-500">ข้อมูลสรุป</span>
                {filters.year !== 'all' && (
                    <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        ปีงบประมาณ {filters.year}
                    </span>
                )}
                </div>
            )}
          </div>
          {currentView === 'dashboard' && (
              <div className="flex gap-2">
                <button 
                    onClick={() => setFilters({name:'', group:'all', year: 'all', activityType: 'all', courseName: ''})}
                    className="px-4 py-2 text-sm text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                ล้างค่าตัวกรอง
                </button>
            </div>
          )}
        </header>

        {/* View Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
            {currentView === 'add' ? (
                <AddDataForm 
                    onCancel={() => setCurrentView('dashboard')} 
                    onSuccess={() => {
                        fetchSheetData(); // Refresh data after success
                        setCurrentView('dashboard'); // Go back to dashboard
                    }} 
                />
            ) : (
                <>
                {/* Dashboard Content */}
                {loading && rawData.length === 0 && (
                    <div className="absolute inset-0 bg-white/80 z-50 flex flex-col items-center justify-center">
                        <Loader2 className="animate-spin text-blue-600 mb-2" size={32} />
                        <p className="text-slate-500 font-medium">กำลังเชื่อมต่อฐานข้อมูล Google Sheets...</p>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <StatCard title="บุคลากร (คน)" value={stats.uniquePeopleCount} subtext="นับจำนวนคน (ไม่ซ้ำ)" icon={UserCheck} colorClass="bg-blue-500" />
                    <StatCard title="กิจกรรมรวม (ครั้ง)" value={stats.totalRecords} subtext="รวมอบรมและประชุม" icon={Users} colorClass="bg-indigo-500" />
                    <StatCard title="เข้าร่วมอบรม" value={stats.trainingCount} icon={BookOpen} colorClass="bg-emerald-500" />
                    <StatCard title="ประชุม/ดูงาน" value={stats.meetingCount} icon={Calendar} colorClass="bg-purple-500" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <Card className="lg:col-span-2">
                    <div className="flex items-center gap-2 mb-6">
                        <BarChart2 className="text-slate-400" size={20} />
                        <h3 className="font-bold text-lg text-slate-700">จำนวนการเข้าร่วมกิจกรรม (แยกตามกลุ่มงาน)</h3>
                    </div>
                    {stats.barData.length > 0 ? (
                        <SimpleBarChart data={stats.barData} />
                    ) : (
                        <div className="h-40 flex items-center justify-center text-slate-400">ไม่มีข้อมูลแสดงกราฟ</div>
                    )}
                    </Card>

                    <Card>
                    <div className="flex items-center gap-2 mb-2">
                        <PieChart className="text-slate-400" size={20} />
                        <h3 className="font-bold text-lg text-slate-700">สัดส่วนกิจกรรม</h3>
                    </div>
                    <SimpleDonutChart data={stats.pieData} />
                    </Card>
                </div>

                <Card className="overflow-hidden p-0">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <FileText className="text-slate-400" size={20} />
                        <h3 className="font-bold text-lg text-slate-700">รายละเอียดการอบรม</h3>
                    </div>
                    <span className="text-sm bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                        แสดง {filteredData.length} รายการ
                    </span>
                    </div>
                    
                    <div className="overflow-x-auto max-h-[500px] overflow-y-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse relative">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold tracking-wider sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="px-6 py-4 bg-slate-50">ชื่อ-สกุล</th>
                            <th className="px-6 py-4 bg-slate-50">กลุ่ม</th>
                            <th className="px-6 py-4 bg-slate-50">หลักสูตร/ประชุม</th>
                            <th className="px-6 py-4 bg-slate-50">ระยะเวลา</th>
                            <th className="px-6 py-4 text-right bg-slate-50">ปีงบประมาณ</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                        {filteredData.length > 0 ? (
                            paginatedData.map((row) => (
                            <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                <div className="font-medium text-slate-800">{row.name}</div>
                                <div className="text-xs text-slate-500 mt-0.5">{row.position}</div>
                                </td>
                                <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap
                                    ${row.group === 'ผู้บริหาร' ? 'bg-purple-100 text-purple-800' : 
                                    row.group === 'บริหารทั่วไป' ? 'bg-blue-100 text-blue-800' :
                                    row.group === 'พัฒนาและบริหารยุทธศาสตร์' ? 'bg-teal-100 text-teal-800' :
                                    row.group === 'งบประมาณ' ? 'bg-rose-100 text-rose-800' :
                                    row.group === 'แผนปฏิบัติราชการ' ? 'bg-amber-100 text-amber-800' :
                                    row.group === 'ติดตามและประเมินผล' ? 'bg-cyan-100 text-cyan-800' :
                                    row.group === 'ยุทธศาสตร์และพัฒนาองค์กร' ? 'bg-orange-100 text-orange-800' :
                                    row.group === 'กลุ่มพัฒนาเครือข่ายและประสานงานพิเศษ' ? 'bg-indigo-100 text-indigo-800' :
                                    'bg-slate-100 text-slate-800'
                                    }`}>
                                    {row.group}
                                </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600 max-w-xs">
                                {row.course ? (
                                    <div className="flex items-start gap-1 text-emerald-600">
                                    <BookOpen size={14} className="mt-0.5 flex-shrink-0" />
                                    <span>{row.course}</span>
                                    </div>
                                ) : row.meeting ? (
                                    <div className="flex items-start gap-1 text-blue-600">
                                    <Users size={14} className="mt-0.5 flex-shrink-0" />
                                    <span>{row.meeting}</span>
                                    </div>
                                ) : (
                                    <span className="text-slate-400 italic">- ไม่มีข้อมูล -</span>
                                )}
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600 whitespace-nowrap">
                                {row.duration ? (
                                    <div className="flex items-center gap-1 text-slate-500">
                                    <Clock size={14} />
                                    <span>{row.duration}</span>
                                    </div>
                                ) : "-"}
                                </td>
                                <td className="px-6 py-4 text-right">
                                {row.year !== 'ไม่ระบุปี' ? (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-600">
                                    {row.year}
                                    </span>
                                ) : (
                                    <span className="text-xs text-slate-300">-</span>
                                )}
                                </td>
                            </tr>
                            ))
                        ) : (
                            <tr>
                            <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                                ไม่พบข้อมูลที่ตรงกับเงื่อนไข
                            </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                    </div>

                    {/* Pagination Controls */}
                    {filteredData.length > 0 && (
                        <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                            <div className="text-sm text-slate-500 hidden sm:block">
                                แสดง {((currentPage - 1) * ITEMS_PER_PAGE) + 1} ถึง {Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)} จาก {filteredData.length} รายการ
                            </div>
                            <div className="flex items-center gap-2 mx-auto sm:mx-0">
                                <button
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    disabled={currentPage === 1}
                                    className="p-2 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white text-slate-600"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <div className="flex items-center gap-1">
                                    {getPageNumbers().map(p => (
                                        <button
                                            key={p}
                                            onClick={() => setCurrentPage(p)}
                                            className={`min-w-[32px] h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-colors px-1
                                                ${currentPage === p 
                                                    ? 'bg-blue-600 text-white shadow-sm' 
                                                    : 'text-slate-600 hover:bg-white border border-transparent hover:border-slate-200'
                                                }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    disabled={currentPage === totalPages}
                                    className="p-2 border border-slate-200 rounded-lg hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-white text-slate-600"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </Card>
                </>
            )}
        </div>
      </main>
    </div>
  );
};

export default App;
