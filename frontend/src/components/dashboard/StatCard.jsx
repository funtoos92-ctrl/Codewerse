import React from 'react';

/**
 * StatCard – top-row KPI card with icon, value and subtitle.
 */
const StatCard = ({ label, value, subtitle, icon: Icon, iconColor = 'text-primary-600', iconBg = 'bg-primary-50', trend }) => (
  <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-6 flex flex-col gap-3.5 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <span className="text-base font-bold text-gray-500 dark:text-slate-400">{label}</span>
      <div className={`${iconBg} p-2.5 rounded-xl`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
    </div>
    <div className="flex items-end gap-2.5">
      <span className="text-4xl font-black text-gray-900 dark:text-white leading-none">{value}</span>
      {trend !== undefined && (
        <span className={`text-sm font-bold mb-0.5 ${trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
          {trend > 0 ? `↑ +${trend}` : trend < 0 ? `↓ ${trend}` : '→ 0'}
        </span>
      )}
    </div>
    {subtitle && <p className="text-sm font-medium text-gray-400 dark:text-slate-500">{subtitle}</p>}
  </div>
);

export default StatCard;
