import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  trend?: number;
  icon: LucideIcon;
  trendLabel?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, trend, icon: Icon, trendLabel = "vs last month" }) => {
  const isPositive = trend && trend >= 0;

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-soft hover:shadow-lg transition-all duration-300 group">
      <div className="flex justify-between items-start mb-2">
        <div className="p-3 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors">
          <Icon className="w-6 h-6 text-indigo-600" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${
              isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}>
            {isPositive ? '+' : ''}{trend}%
          </div>
        )}
      </div>
      
      <div className="mt-4">
          <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
          <h3 className="text-3xl font-bold text-slate-900 tracking-tight">{value}</h3>
          <p className="text-xs text-slate-400 mt-2 font-medium">{trendLabel}</p>
      </div>
    </div>
  );
};

export default StatCard;