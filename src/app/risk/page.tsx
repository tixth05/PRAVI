'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Asset } from '@/types';
import { calculateAssetRisk } from '@/lib/risk-engine';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { useApp } from '@/context/AppContext';
import { 
  ShieldAlert, 
  Search, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  Building, 
  ChevronRight, 
  Sparkles,
  Info
} from 'lucide-react';

export default function RiskPage() {
  const { refreshKey } = useApp();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  useEffect(() => {
    fetch('/api/assets')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          // Sort by risk descending
          const sorted = [...json.data].sort((a: Asset, b: Asset) => b.riskScore - a.riskScore);
          setAssets(sorted);
          setSelectedAsset(sorted[0]);
        }
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const assessment = selectedAsset ? calculateAssetRisk(selectedAsset, 3, 1) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Transparent Rule-Based Risk Intelligence
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Explainable risk scoring based on physical condition, strategic criticality, operational age, and maintenance backlog.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
            DETERMINISTIC ENGINE • NO BLACK BOX
          </span>
        </div>
      </div>

      {/* Risk Grid: Asset List on Left, "Why this risk?" Breakdown on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Ranked Asset List */}
        <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 pb-2 border-b border-slate-200 dark:border-slate-800">
            Portfolio Assets Ranked by Risk
          </div>

          {loading ? (
            <div className="py-8 text-center text-slate-500 text-xs">Loading assets...</div>
          ) : (
            <div className="space-y-2">
              {assets.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id;
                const isHighRisk = asset.risk === 'HIGH' || asset.risk === 'CRITICAL';

                return (
                  <div
                    key={asset.id}
                    onClick={() => setSelectedAsset(asset)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-gov-50 dark:bg-gov-950/40 border-gov-500 ring-2 ring-gov-500/20 shadow-xs'
                        : 'bg-slate-50/50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800">
                          {asset.code}
                        </span>
                        <StatusBadge status={asset.condition} size="sm" />
                      </div>
                      <span className={`text-xs font-bold font-mono ${isHighRisk ? 'text-rose-600' : 'text-slate-700 dark:text-slate-300'}`}>
                        {asset.riskScore}/100 ({asset.risk})
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-2 truncate">
                      {asset.name}
                    </h4>

                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center justify-between">
                      <span>{asset.type}</span>
                      <span>Criticality: <strong>{asset.criticality}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: "Why this risk?" Detailed Factor Breakdown */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
          {selectedAsset && assessment ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                      {selectedAsset.code}
                    </span>
                    <span className="text-xs font-bold text-gov-700 dark:text-gov-400">
                      {selectedAsset.type}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                    Risk Assessment for {selectedAsset.name}
                  </h3>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-500">Calculated Risk Index</div>
                  <div className={`text-2xl font-black ${selectedAsset.risk === 'HIGH' ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {assessment.totalScore} / 100 ({assessment.overallRisk})
                  </div>
                </div>
              </div>

              {/* Factors Breakdown */}
              <div className="space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  "Why this Risk?" Contributing Factor Breakdown:
                </div>

                {assessment.factors.map((factor, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                        {factor.factor}
                      </span>
                      <span className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                        factor.impact === 'CRITICAL' ? 'bg-rose-100 text-rose-900' :
                        factor.impact === 'HIGH' ? 'bg-amber-100 text-amber-900' :
                        'bg-slate-200 text-slate-800'
                      }`}>
                        +{factor.scoreContribution} Pts Impact ({factor.impact})
                      </span>
                    </div>

                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                      {factor.details}
                    </p>

                    <div className="mt-3 p-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                      <strong className="text-gov-700 dark:text-gov-400">Prescribed Engineering Action:</strong> {factor.recommendation}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-300 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-100">
                <strong>Human Decision Mandate:</strong> Risk scores provide transparent prioritization advice. Final maintenance intervention orders and budget allocation decisions must be signed off by authorized engineers.
              </div>
            </div>
          ) : (
            <div className="py-20 text-center text-slate-500">
              Select an asset from the left to view its transparent risk factor calculation.
            </div>
          )}

          {selectedAsset && (
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end">
              <Link href={`/assets/${selectedAsset.id}`}>
                <Button size="md" variant="primary">
                  Open Asset 360 & Take Action →
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
