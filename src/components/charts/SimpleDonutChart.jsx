import React from 'react';
import { PieChart } from 'lucide-react';

const SimpleDonutChart = ({ data }) => {
  const total = data.reduce((acc, curr) => acc + curr.value, 0);
  let currentAngle = 0;
  
  if (total === 0) {
    return (
        <div className="flex flex-col items-center justify-center py-10 text-slate-400">
            <PieChart size={48} className="mb-2 opacity-50" />
            <span>ไม่มีข้อมูล</span>
        </div>
    );
  }

  const gradientParts = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (percentage / 100) * 360;
    const color = item.color;
    const start = currentAngle;
    const end = currentAngle + angle;
    currentAngle = end;
    return `${color} ${start}deg ${end}deg`;
  });

  const gradientString = `conic-gradient(${gradientParts.join(', ')})`;

  return (
    <div className="flex flex-col items-center justify-center py-4">
      <div className="relative w-48 h-48 rounded-full" style={{ background: gradientString }}>
        <div className="absolute inset-0 m-auto w-32 h-32 bg-white rounded-full flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-slate-700">{total}</span>
          <span className="text-xs text-slate-500">รายการทั้งหมด</span>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 w-full">
        {data.map(item => (
          <div key={item.label} className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
            <span className="text-sm text-slate-600">{item.label} ({item.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SimpleDonutChart;
