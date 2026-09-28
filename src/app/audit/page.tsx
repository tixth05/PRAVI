'use client';

import React, { useEffect, useState } from 'react';
import { AuditEvent } from '@/types';
import { AuditTimeline } from '@/components/common/AuditTimeline';
import { useApp } from '@/context/AppContext';
import { History, Filter, Search, ShieldCheck } from 'lucide-react';

export default function AuditPage() {
  const { refreshKey } = useApp();
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntity, setSelectedEntity] = useState<string>('ALL');

  useEffect(() => {
    fetch('/api/audit')
      .then(res => res.json())
      .then(json => {
        if (json.success) setEvents(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const filteredEvents = events.filter(e => {
    return selectedEntity === 'ALL' || e.entityType === selectedEntity;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Auditable Governance & Decision Ledger
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Immutable trace of every statutory approval, project progression, inspection submission, and work order verification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            CRYPTOGRAPHIC & TAMPER-EVIDENT TRACE
          </span>
        </div>
      </div>

      {/* Filter entity pills */}
      <div className="bg-white dark:bg-slate-850 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shadow-xs">
        <span className="text-xs font-semibold text-slate-500 shrink-0">Filter Event Domain:</span>
        {[
          { id: 'ALL', label: 'All Records' },
          { id: 'APPROVAL', label: 'Statutory Approvals' },
          { id: 'PROJECT', label: 'Projects & Progress' },
          { id: 'INSPECTION', label: 'Field Inspections' },
          { id: 'WORK_ORDER', label: 'Work Orders' },
          { id: 'DEPENDENCY', label: 'Dependencies' },
          { id: 'ASSET', label: 'Assets' },
        ].map(ent => (
          <button
            key={ent.id}
            onClick={() => setSelectedEntity(ent.id)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedEntity === ent.id
                ? 'bg-gov-700 text-white dark:bg-gov-600 font-bold'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {ent.label}
          </button>
        ))}
      </div>

      {/* Timeline Stream */}
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading audit ledger...</div>
      ) : (
        <AuditTimeline
          events={filteredEvents}
          title="Immutable Platform Governance Ledger"
          emptyMessage="No audit records match the selected domain filter."
        />
      )}
    </div>
  );
}
