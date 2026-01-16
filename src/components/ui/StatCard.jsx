import React from 'react';
import Card from './Card';

const StatCard = ({ title, value, subtext, icon: Icon, colorClass }) => (
  <Card className="flex items-center space-x-4 hover:shadow-md transition-shadow relative overflow-hidden">
    <div className={`p-3 rounded-full ${colorClass} bg-opacity-10 z-10`}>
      <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
    </div>
    <div className="z-10">
      <p className="text-sm text-slate-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      {subtext && <p className="text-xs text-slate-400 mt-1">{subtext}</p>}
    </div>
  </Card>
);

export default StatCard;
