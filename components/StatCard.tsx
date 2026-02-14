
import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down' | 'stable';
  colorClass: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, unit, icon, trend, colorClass }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between transition-transform hover:scale-[1.02]">
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-slate-800">{value}</span>
          {unit && <span className="text-slate-400 text-sm">{unit}</span>}
        </div>
      </div>
      <div className={`p-4 rounded-xl ${colorClass}`}>
        {icon}
      </div>
    </div>
  );
};

export default StatCard;
