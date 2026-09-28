import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  badge?: {
    text: string;
    variant: 'danger' | 'warning' | 'success' | 'info';
  };
  onClick?: () => void;
  accentColor?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  badge,
  onClick,
  accentColor = 'bg-gov-700',
}) => {
  const isClickable = !!onClick;

  return (
    <div
      onClick={onClick}
      className={`relative bg-white dark:bg-slate-850 p-5 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-sm transition-all overflow-hidden ${
        isClickable ? 'cursor-pointer hover:shadow-md hover:border-gov-400 dark:hover:border-gov-600' : ''
      }`}
    >
      <div className={`absolute top-0 left-0 right-0 h-1 ${accentColor}`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 mt-1.5 tracking-tight">
            {value}
          </div>
          {subtext && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {subtext}
            </p>
          )}
        </div>
        <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-gov-800 dark:text-gov-300">
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
      {badge && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
              badge.variant === 'danger'
                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                : badge.variant === 'warning'
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                : badge.variant === 'success'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
            }`}
          >
            {badge.text}
          </span>
          {isClickable && (
            <span className="text-xs text-gov-700 dark:text-gov-400 font-medium hover:underline">
              View items →
            </span>
          )}
        </div>
      )}
    </div>
  );
};
