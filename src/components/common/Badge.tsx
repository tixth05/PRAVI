import React from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  ShieldAlert, 
  ShieldCheck, 
  AlertCircle,
  HelpCircle,
  Construction,
  Check
} from 'lucide-react';

interface BadgeProps {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple';
  status?: string;
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
  icon?: boolean;
}

export const StatusBadge: React.FC<BadgeProps> = ({
  variant,
  status,
  size = 'md',
  children,
  icon = true,
}) => {
  const s = (status || (typeof children === 'string' ? children : '')).toUpperCase();
  
  let resolvedVariant = variant || 'neutral';
  let IconComponent: React.ComponentType<{ className?: string }> = HelpCircle;

  if (['APPROVED', 'COMPLETED', 'VERIFIED', 'HEALTHY', 'OPERATIONAL', 'EXCELLENT', 'GOOD', 'LOW'].includes(s)) {
    resolvedVariant = 'success';
    IconComponent = CheckCircle2;
  } else if (['PENDING', 'IN_REVIEW', 'SCHEDULED', 'NEEDS_ATTENTION', 'FAIR', 'MEDIUM', 'ASSIGNED', 'DRAFT'].includes(s)) {
    resolvedVariant = 'warning';
    IconComponent = Clock;
  } else if (['REJECTED', 'BLOCKED', 'BLOCKING', 'CRITICAL', 'OVERDUE', 'POOR', 'HIGH', 'ON_HOLD'].includes(s)) {
    resolvedVariant = 'danger';
    IconComponent = s === 'BLOCKING' || s === 'BLOCKED' ? AlertOctagonIcon : ShieldAlert;
  } else if (['IN_PROGRESS', 'BUILD_INSTALL', 'UNDER_MAINTENANCE', 'PROCURE'].includes(s)) {
    resolvedVariant = 'info';
    IconComponent = Construction;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3 py-1.5 gap-2 font-semibold',
  };

  const variantClasses = {
    success: 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800',
    warning: 'bg-amber-50 text-amber-900 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    danger: 'bg-rose-50 text-rose-900 border border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
    info: 'bg-blue-50 text-blue-900 border border-blue-300 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800',
    neutral: 'bg-slate-100 text-slate-800 border border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    purple: 'bg-purple-50 text-purple-900 border border-purple-300 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800',
  };

  const displayText = children || s.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center rounded-md whitespace-nowrap ${sizeClasses[size]} ${variantClasses[resolvedVariant]}`}
      role="status"
    >
      {icon && <IconComponent className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} aria-hidden="true" />}
      <span>{displayText}</span>
    </span>
  );
};

function AlertOctagonIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      width="14" 
      height="14" 
      stroke="currentColor" 
      strokeWidth="2" 
      fill="none" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
