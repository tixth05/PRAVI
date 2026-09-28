import React from 'react';
import { AuditEvent } from '@/types';
import { 
  History, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Wrench, 
  Layers, 
  ClipboardCheck 
} from 'lucide-react';

interface AuditTimelineProps {
  events: AuditEvent[];
  title?: string;
  emptyMessage?: string;
}

export const AuditTimeline: React.FC<AuditTimelineProps> = ({
  events,
  title = 'Auditable History & Decision Log',
  emptyMessage = 'No historical events logged yet.',
}) => {
  const getActionIcon = (action: string) => {
    if (action.includes('APPROVAL')) return UserCheck;
    if (action.includes('INSPECTION')) return ClipboardCheck;
    if (action.includes('WORK_ORDER') || action.includes('MAINTENANCE')) return Wrench;
    if (action.includes('LIFECYCLE')) return Layers;
    return FileText;
  };

  const formatTimestamp = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-gov-700 dark:text-gov-400" />
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full font-mono">
          {events.length} immutable records
        </span>
      </div>

      {events.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
          {emptyMessage}
        </p>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
          {events.map((event) => {
            const Icon = getActionIcon(event.action);
            return (
              <div key={event.id} className="relative group">
                {/* Timeline Node */}
                <div className="absolute -left-[27px] top-0.5 w-6 h-6 rounded-full bg-white dark:bg-slate-900 border-2 border-gov-600 dark:border-gov-400 flex items-center justify-center text-gov-700 dark:text-gov-300">
                  <Icon className="w-3 h-3" />
                </div>

                {/* Event Card */}
                <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 hover:border-gov-300 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-gov-100 text-gov-900 dark:bg-gov-950 dark:text-gov-200 font-mono">
                        {event.action}
                      </span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {event.entityName}
                      </span>
                    </div>
                    <time className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {formatTimestamp(event.timestamp)}
                    </time>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed">
                    {event.details}
                  </p>

                  {/* Previous / New state diff if present */}
                  {(event.previousState || event.newState) && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex items-center gap-2 text-xs font-mono">
                      {event.previousState && (
                        <span className="text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded">
                          - {event.previousState}
                        </span>
                      )}
                      {event.previousState && event.newState && (
                        <span className="text-slate-400">→</span>
                      )}
                      {event.newState && (
                        <span className="text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded">
                          + {event.newState}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span>Actor:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{event.actorName}</span>
                    <span className="text-slate-400">({event.actorRole})</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
