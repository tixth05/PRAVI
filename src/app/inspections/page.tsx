'use client';

import React, { useEffect, useState } from 'react';
import { Inspection, ConditionRating, Asset } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useApp } from '@/context/AppContext';
import { 
  ClipboardCheck, 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  Camera, 
  Sparkles,
  MapPin,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

export default function InspectionsPage() {
  const { currentUser, refreshKey, triggerRefresh, showToast } = useApp();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Inspection Form Modal State
  const [selectedInspection, setSelectedInspection] = useState<Inspection | null>(null);
  const [overallCondition, setOverallCondition] = useState<ConditionRating>('POOR');
  const [checklist, setChecklist] = useState<{ item: string; checked: boolean; notes?: string }[]>([
    { item: 'Pavement Surface & Rutting Distress', checked: true, notes: 'Fatigue alligator cracking detected in Lane 1-2' },
    { item: 'Culverts & Stormwater Drainage Outfalls', checked: true, notes: 'Shoulder clear of debris' },
    { item: 'Bridge Expansion Thermal Joints', checked: true, notes: 'Joint seals intact' },
    { item: 'Retro-Reflective Signage & Crash Barriers', checked: true, notes: 'Sign reflectivity verified' },
    { item: 'High-Mast Lighting & Electrical Conduit', checked: false, notes: 'Check in progress' }
  ]);
  const [findings, setFindings] = useState<{
    category: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
    recommendedAction: string;
  }[]>([
    {
      category: 'Pavement Surface Degradation',
      severity: 'HIGH',
      description: 'Severe longitudinal alligator cracking (depth 18mm) on outer commercial freight lane.',
      recommendedAction: 'Execute urgent cold milling and 40mm Bituminous Concrete overlay rehabilitation.'
    }
  ]);
  const [generalNotes, setGeneralNotes] = useState('Surveillance audit reveals heavy vehicle axle wear on primary corridor section. Work order needed.');
  const [followUpMaintenance, setFollowUpMaintenance] = useState(true);
  const [maintenancePriority, setMaintenancePriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('HIGH');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [inspRes, astRes] = await Promise.all([
          fetch('/api/inspections').then(r => r.json()),
          fetch('/api/assets').then(r => r.json())
        ]);
        if (inspRes.success) setInspections(inspRes.data);
        if (astRes.success) setAssets(astRes.data);
      } catch (e) {
        console.error('Error loading inspections:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [refreshKey]);

  const handleOpenInspection = (insp: Inspection) => {
    setSelectedInspection(insp);
    setOverallCondition(insp.overallCondition || 'POOR');
    if (insp.checklist && insp.checklist.length > 0) {
      setChecklist(insp.checklist);
    }
    if (insp.findings && insp.findings.length > 0) {
      setFindings(insp.findings);
    }
  };

  const handleToggleChecklist = (index: number) => {
    setChecklist(prev => {
      const next = [...prev];
      next[index] = { ...next[index], checked: !next[index].checked };
      return next;
    });
  };

  const handleSubmitInspection = async () => {
    if (!selectedInspection) return;

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inspectionId: selectedInspection.id,
          data: {
            overallCondition,
            checklist,
            findings,
            generalNotes,
            followUpMaintenanceNeeded: followUpMaintenance,
            maintenancePriority: followUpMaintenance ? maintenancePriority : undefined,
            evidencePhotos: [
              {
                id: `p-${Date.now()}`,
                url: '/demo/road-crack-evidence.jpg',
                caption: 'Pavement fatigue cracking Lane 1 Chainage KM 16+400',
                timestamp: new Date().toISOString()
              }
            ]
          },
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            role: currentUser.role
          }
        })
      });

      const data = await res.json();
      if (data.success) {
        showToast(
          'success', 
          'Inspection Submitted', 
          `Inspection recorded. Asset ${selectedInspection.assetCode} condition updated to ${overallCondition}.${data.data.workOrder ? ` Generated Work Order ${data.data.workOrder.code}` : ''}`
        );
        setSelectedInspection(null);
        triggerRefresh();
      } else {
        showToast('error', 'Submission Failed', data.error);
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Field Asset Surveillance & Quality Audits
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Standardized inspection checklists, condition rating, photographic evidence logging, and work order generation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            FIELD SURVEILLANCE WING
          </span>
        </div>
      </div>

      {/* Inspections Grid */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-slate-500">Loading scheduled inspections...</div>
        ) : inspections.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800">
            <ClipboardCheck className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No inspections currently scheduled</p>
          </div>
        ) : (
          inspections.map((insp) => {
            const isRoadDemo = insp.assetId === 'ast-road-102';
            const isScheduled = insp.status === 'SCHEDULED';

            return (
              <div
                key={insp.id}
                className={`bg-white dark:bg-slate-850 rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${
                  isScheduled
                    ? 'border-amber-300 dark:border-amber-900/60 ring-1 ring-amber-300/40'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <StatusBadge status={insp.status} size="sm" />
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {insp.assetCode}
                      </span>
                      <span className="text-xs font-bold text-gov-700 dark:text-gov-400">
                        {insp.assetType}
                      </span>
                      {isRoadDemo && isScheduled && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400 text-slate-950 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          GOLDEN PATH STEP 3
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      Surveillance Audit on {insp.assetName}
                    </h3>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <div>Assigned Inspector: <strong className="text-slate-800 dark:text-slate-200">{insp.inspectorName}</strong></div>
                      <div>Scheduled Date: <strong className="text-slate-800 dark:text-slate-200">{insp.scheduledDate}</strong></div>
                      {insp.completedDate && (
                        <div className="text-emerald-700 dark:text-emerald-400">
                          Submitted On: {new Date(insp.completedDate).toLocaleString()}
                        </div>
                      )}
                      <div>
                        Overall Condition: <strong className="text-slate-900 dark:text-slate-100">{insp.overallCondition}</strong>
                      </div>
                    </div>

                    {insp.findings && insp.findings.length > 0 && (
                      <div className="mt-3 space-y-1.5">
                        <div className="text-xs font-bold text-rose-600">
                          Recorded Findings ({insp.findings.length}):
                        </div>
                        {insp.findings.map((f, i) => (
                          <div key={i} className="p-2 bg-rose-50 dark:bg-rose-950/30 rounded border border-rose-200 dark:border-rose-900 text-xs">
                            <span className="font-bold text-rose-900 dark:text-rose-200">[{f.severity}] {f.category}:</span> {f.description}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2 pt-2 lg:pt-0">
                    {isScheduled ? (
                      <Button
                        variant="primary"
                        size="md"
                        icon={<ClipboardCheck className="w-4 h-4" />}
                        onClick={() => handleOpenInspection(insp)}
                      >
                        Conduct Field Inspection →
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenInspection(insp)}
                      >
                        View Inspection Record
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CONDUCT INSPECTION MODAL */}
      <Modal
        isOpen={!!selectedInspection}
        onClose={() => setSelectedInspection(null)}
        title={`Infrastructure Field Inspection: ${selectedInspection?.assetCode}`}
        subtitle={`Asset: ${selectedInspection?.assetName}`}
        size="xl"
      >
        <div className="space-y-5 text-xs sm:text-sm">
          {/* 1. Condition Rating */}
          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Overall Physical Condition Rating:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'EXCELLENT', label: 'Excellent', color: 'border-emerald-500' },
                { id: 'GOOD', label: 'Good (Sound)', color: 'border-emerald-600' },
                { id: 'POOR', label: 'Poor (Degraded)', color: 'border-amber-600' },
                { id: 'CRITICAL', label: 'Critical (Distress)', color: 'border-rose-600' },
              ].map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setOverallCondition(c.id as ConditionRating)}
                  className={`py-2 px-3 rounded-lg font-bold border text-xs flex items-center justify-center transition-colors ${
                    overallCondition === c.id
                      ? 'bg-gov-700 text-white border-gov-700 shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Standardized Field Checklist */}
          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Field Verification Checklist:
            </label>
            <div className="space-y-2 bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
              {checklist.map((chk, i) => (
                <div key={i} className="flex items-start gap-2 text-xs">
                  <input
                    type="checkbox"
                    id={`chk-${i}`}
                    checked={chk.checked}
                    onChange={() => handleToggleChecklist(i)}
                    className="mt-0.5 rounded text-gov-600 focus:ring-gov-500 cursor-pointer"
                  />
                  <label htmlFor={`chk-${i}`} className="flex-1 cursor-pointer">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{chk.item}</span>
                    {chk.notes && (
                      <span className="block text-slate-500 text-[11px]">{chk.notes}</span>
                    )}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Findings / Distress Details */}
          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Specific Distress Finding / Hazard Details:
            </label>
            {findings.map((f, i) => (
              <div key={i} className="p-3 bg-white dark:bg-slate-850 rounded-lg border border-slate-300 dark:border-slate-700 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-slate-500">Distress Category:</span>
                    <input
                      type="text"
                      value={f.category}
                      onChange={(e) => {
                        const next = [...findings];
                        next[i].category = e.target.value;
                        setFindings(next);
                      }}
                      className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-xs"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500">Severity:</span>
                    <select
                      value={f.severity}
                      onChange={(e) => {
                        const next = [...findings];
                        next[i].severity = e.target.value as any;
                        setFindings(next);
                      }}
                      className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-xs"
                    >
                      <option value="HIGH">High Severity</option>
                      <option value="CRITICAL">Critical Severity</option>
                      <option value="MEDIUM">Medium Severity</option>
                      <option value="LOW">Low Severity</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] text-slate-500">Observation:</span>
                  <input
                    type="text"
                    value={f.description}
                    onChange={(e) => {
                      const next = [...findings];
                      next[i].description = e.target.value;
                      setFindings(next);
                    }}
                    className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-xs"
                  />
                </div>

                <div>
                  <span className="text-[11px] text-slate-500">Recommended Action:</span>
                  <input
                    type="text"
                    value={f.recommendedAction}
                    onChange={(e) => {
                      const next = [...findings];
                      next[i].recommendedAction = e.target.value;
                      setFindings(next);
                    }}
                    className="w-full p-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* 4. Trigger Work Order Toggle */}
          <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 rounded-lg border border-amber-300 dark:border-amber-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="wo-toggle"
                  checked={followUpMaintenance}
                  onChange={(e) => setFollowUpMaintenance(e.target.checked)}
                  className="rounded text-gov-600 focus:ring-gov-500 cursor-pointer"
                />
                <label htmlFor="wo-toggle" className="font-bold text-amber-950 dark:text-amber-100 cursor-pointer">
                  Generate Corrective Maintenance Work Order Immediately
                </label>
              </div>
              {followUpMaintenance && (
                <select
                  value={maintenancePriority}
                  onChange={(e) => setMaintenancePriority(e.target.value as any)}
                  className="text-xs p-1 bg-white dark:bg-slate-800 border border-amber-400 rounded font-bold"
                >
                  <option value="CRITICAL">Critical Priority</option>
                  <option value="HIGH">High Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                </select>
              )}
            </div>
            <p className="text-[11px] text-amber-900 dark:text-amber-200">
              When checked, this will automatically dispatch a high-priority work order to the Maintenance Wing.
            </p>
          </div>

          {/* 5. Photographic Evidence Simulation */}
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-gov-600" />
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200">Photographic Evidence Attachment</span>
                <span className="block text-[11px] text-slate-500">1 Geo-tagged photo attached (road-crack-evidence.jpg)</span>
              </div>
            </div>
            <span className="text-xs font-mono bg-slate-200 dark:bg-slate-700 px-2 py-1 rounded">
              GPS: [23.0750°N, 72.5250°E]
            </span>
          </div>

          {/* Modal Footer Controls */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedInspection(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isSubmitting}
              onClick={handleSubmitInspection}
            >
              Submit Official Inspection & Update Asset
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
