'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Dependency } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useApp } from '@/context/AppContext';
import { 
  GitMerge, 
  Search, 
  Filter, 
  AlertOctagon, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Building, 
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';

export default function DependenciesPage() {
  const { refreshKey } = useApp();
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterBlocker, setFilterBlocker] = useState<string>('ALL');
  const [filterDept, setFilterDept] = useState<string>('ALL');

  useEffect(() => {
    fetch('/api/dependencies')
      .then(res => res.json())
      .then(json => {
        if (json.success) setDependencies(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const filtered = dependencies.filter(d => {
    const matchesBlocker = filterBlocker === 'ALL' || d.blockerStatus === filterBlocker;
    const matchesDept = filterDept === 'ALL' || d.department === filterDept;
    return matchesBlocker && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <GitMerge className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Cross-Department Dependency Intelligence Matrix
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Track first-class cross-agency dependencies holding up infrastructure project progression.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200">
            BLOCKER DETECTION ACTIVE
          </span>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-white dark:bg-slate-850 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Blocker Filter:</span>
          {['ALL', 'BLOCKING', 'NON_BLOCKING'].map(b => (
            <button
              key={b}
              onClick={() => setFilterBlocker(b)}
              className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                filterBlocker === b
                  ? 'bg-gov-700 text-white dark:bg-gov-600 font-bold'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {b.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Department:</span>
          <select
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
            className="text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <option value="ALL">All Departments</option>
            <option value="RAILWAYS">Western Railways</option>
            <option value="WATER_RESOURCES">Urban Water Board</option>
            <option value="POWER_ENERGY">State Electricity</option>
            <option value="TRAFFIC_POLICE">Traffic Police</option>
            <option value="REVENUE_LAND">Revenue & Land Office</option>
          </select>
        </div>
      </div>

      {/* Dependencies Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading dependencies matrix...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800">
          <GitMerge className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No dependencies match the filters</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((dep) => {
            const isBlocking = dep.blockerStatus === 'BLOCKING' && dep.status !== 'APPROVED';
            const isRailwayCrossing = dep.id === 'dep-rail-01';

            return (
              <div
                key={dep.id}
                className={`bg-white dark:bg-slate-850 rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${
                  isBlocking
                    ? 'border-rose-300 dark:border-rose-900/60 ring-1 ring-rose-300/40 bg-rose-50/20 dark:bg-rose-950/10'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <StatusBadge status={dep.status} size="sm" />
                      <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded ${
                        isBlocking
                          ? 'bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200 flex items-center gap-1'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {isBlocking && <AlertOctagon className="w-3 h-3 text-rose-600" />}
                        {dep.blockerStatus}
                      </span>
                      <span className="text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/50 px-2 py-0.5 rounded">
                        {dep.departmentName}
                      </span>
                      {isRailwayCrossing && isBlocking && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400 text-slate-950 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          CRITICAL CORRIDOR BOTTLENECK
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      {dep.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {dep.description}
                    </p>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <div>Project: <strong className="text-slate-800 dark:text-slate-200">{dep.projectName}</strong></div>
                      <div>Responsible Officer: <strong className="text-slate-800 dark:text-slate-200">{dep.ownerName} ({dep.ownerRole})</strong></div>
                      <div>Required For: <strong className="text-slate-800 dark:text-slate-200">{dep.requiredForStage}</strong> (Due: {dep.dueDate})</div>
                    </div>
                  </div>

                  <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2 pt-2 lg:pt-0">
                    <Link href={`/projects/${dep.projectId}`}>
                      <Button size="sm" variant="outline">
                        View in Project 360 →
                      </Button>
                    </Link>
                    {isBlocking && (
                      <Link href="/approvals">
                        <Button size="sm" variant="danger">
                          Execute Officer Review →
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
