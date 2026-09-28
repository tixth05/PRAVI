'use client';

import React, { useEffect, useState } from 'react';
import { WorkOrder, ConditionRating } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useApp } from '@/context/AppContext';
import { 
  Wrench, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  Camera, 
  Sparkles,
  Layers,
  ChevronRight
} from 'lucide-react';

export default function MaintenancePage() {
  const { currentUser, refreshKey, triggerRefresh, showToast } = useApp();
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Execution Modal State (Contractor)
  const [executingWo, setExecutingWo] = useState<WorkOrder | null>(null);
  const [contractorNotes, setContractorNotes] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);

  // Human Verification Modal State
  const [verifyingWo, setVerifyingWo] = useState<WorkOrder | null>(null);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [improvedCondition, setImprovedCondition] = useState<ConditionRating>('GOOD');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    fetch('/api/maintenance')
      .then(res => res.json())
      .then(json => {
        if (json.success) setWorkOrders(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const filteredWorkOrders = workOrders.filter(w => {
    return selectedStatus === 'ALL' || w.status === selectedStatus;
  });

  // Contractor Completes Work
  const handleCompleteWork = async () => {
    if (!executingWo) return;

    try {
      setIsCompleting(true);
      const res = await fetch(`/api/maintenance/${executingWo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'COMPLETE',
          contractorNotes: contractorNotes || 'Pavement milling and 40mm Bituminous Concrete overlay laid & compacted to 98% density.',
          afterPhotos: [
            {
              id: `ap-${Date.now()}`,
              url: '/demo/road-repaired-after.jpg',
              caption: 'Completed bituminous overlay & restored lane marking'
            }
          ],
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            role: currentUser.role
          }
        })
      });

      const data = await res.json();
      if (data.success) {
        showToast('success', 'Work Completed', `Work Order ${executingWo.code} completed. Ready for human verification.`);
        setExecutingWo(null);
        setContractorNotes('');
        triggerRefresh();
      } else {
        showToast('error', 'Error', data.error);
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsCompleting(false);
    }
  };

  // Human Officer Verifies & Closes
  const handleVerifyWork = async () => {
    if (!verifyingWo) return;

    try {
      setIsVerifying(true);
      const res = await fetch(`/api/maintenance/${verifyingWo.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'VERIFY',
          verificationNotes: verificationNotes || 'On-site engineering inspection completed. Surface roughness index complies with standards.',
          improvedCondition,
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
          'Work Order Officially Verified', 
          `Human sign-off complete. Asset condition restored to ${improvedCondition}. Work Order closed.`
        );
        setVerifyingWo(null);
        setVerificationNotes('');
        triggerRefresh();
      } else {
        showToast('error', 'Verification Failed', data.error);
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Wrench className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Maintenance Work Orders & Contractor Execution
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Dispatch, assignment, photographic before/after proof, and mandatory human quality verification.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            QUALITY VERIFICATION PIPELINE
          </span>
        </div>
      </div>

      {/* Filter Status Pills */}
      <div className="bg-white dark:bg-slate-850 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shadow-xs">
        <span className="text-xs font-semibold text-slate-500 shrink-0">Filter Status:</span>
        {['ALL', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'VERIFIED'].map(s => (
          <button
            key={s}
            onClick={() => setSelectedStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedStatus === s
                ? 'bg-gov-700 text-white dark:bg-gov-600 font-bold'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Work Orders List */}
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading work orders...</div>
      ) : filteredWorkOrders.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800">
          <Wrench className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No work orders match the filter</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredWorkOrders.map((wo) => {
            const isAssignedOrInProgress = wo.status === 'ASSIGNED' || wo.status === 'IN_PROGRESS';
            const isCompletedAwaitingVerification = wo.status === 'COMPLETED';
            const isVerified = wo.status === 'VERIFIED';

            return (
              <div
                key={wo.id}
                className={`bg-white dark:bg-slate-850 rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${
                  isCompletedAwaitingVerification
                    ? 'border-amber-300 dark:border-amber-900/60 ring-1 ring-amber-300/40'
                    : isVerified
                    ? 'border-emerald-300 dark:border-emerald-900/60'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {wo.code}
                      </span>
                      <StatusBadge status={wo.status} size="sm" />
                      <span className="text-xs font-bold text-rose-600 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded">
                        Priority: {wo.priority}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        Asset: {wo.assetCode}
                      </span>
                      {isCompletedAwaitingVerification && (
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-400 text-slate-950 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          AWAITING HUMAN VERIFICATION (STEP 4)
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      {wo.title}
                    </h3>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <div>Assigned Contractor: <strong className="text-slate-800 dark:text-slate-200">{wo.assignedContractor} ({wo.assignedTeam})</strong></div>
                      <div>Target Handover: <strong className="text-slate-800 dark:text-slate-200">{wo.targetCompletionDate}</strong></div>
                      <div>Scope / Instructions: <em>{wo.instructions}</em></div>
                      {wo.actualCompletionDate && (
                        <div className="text-emerald-700 dark:text-emerald-400">
                          Executed Date: {new Date(wo.actualCompletionDate).toLocaleString()}
                        </div>
                      )}
                    </div>

                    {wo.contractorNotes && (
                      <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">Contractor Execution Notes:</span> {wo.contractorNotes}
                      </div>
                    )}

                    {wo.verifiedAt && (
                      <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-100">
                        <div className="font-bold flex items-center gap-1.5 text-emerald-900 dark:text-emerald-200">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          Verified by {wo.verifiedByName} on {new Date(wo.verifiedAt).toLocaleString()}
                        </div>
                        <p className="mt-0.5">"{wo.verificationNotes}"</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2 pt-2 lg:pt-0">
                    {isAssignedOrInProgress && (
                      <Button
                        variant="primary"
                        size="md"
                        icon={<Wrench className="w-4 h-4" />}
                        onClick={() => {
                          setExecutingWo(wo);
                          setContractorNotes('');
                        }}
                      >
                        Submit Work Completion →
                      </Button>
                    )}

                    {isCompletedAwaitingVerification && (
                      <Button
                        variant="success"
                        size="md"
                        icon={<ShieldCheck className="w-4 h-4" />}
                        onClick={() => {
                          setVerifyingWo(wo);
                          setVerificationNotes('');
                          setImprovedCondition('GOOD');
                        }}
                      >
                        Execute Human Verification Sign-off →
                      </Button>
                    )}

                    {isVerified && (
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Closed & Verified</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CONTRACTOR EXECUTION COMPLETION MODAL */}
      <Modal
        isOpen={!!executingWo}
        onClose={() => setExecutingWo(null)}
        title="Submit Maintenance Work Order Completion"
        subtitle={`Work Order: ${executingWo?.code} - ${executingWo?.assetCode}`}
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1">
            <div><strong>Asset:</strong> {executingWo?.assetName}</div>
            <div><strong>Assigned Team:</strong> {executingWo?.assignedTeam}</div>
            <div><strong>Directives:</strong> {executingWo?.instructions}</div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Contractor Execution Summary & Materials Applied <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="e.g. Milled top 40mm damaged asphalt, laid hot-mix bituminous concrete, compacted with 10-ton vibratory roller. Restored thermoplastic lane markings."
              value={contractorNotes}
              onChange={(e) => setContractorNotes(e.target.value)}
              className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm"
            />
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-600" />
              <div>
                <span className="font-bold">Post-Execution Photographic Proof</span>
                <span className="block text-[11px] text-slate-500">After-repair photo attached (road-repaired-after.jpg)</span>
              </div>
            </div>
            <span className="text-xs font-mono bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded font-bold">
              COMPACTION: 98%
            </span>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExecutingWo(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isCompleting}
              onClick={handleCompleteWork}
            >
              Submit for Human Quality Verification
            </Button>
          </div>
        </div>
      </Modal>

      {/* HUMAN VERIFICATION SIGN-OFF MODAL */}
      <Modal
        isOpen={!!verifyingWo}
        onClose={() => setVerifyingWo(null)}
        title="Human Quality Verification & Asset Condition Restoration"
        subtitle={`Verifying: ${verifyingWo?.code} (${verifyingWo?.assetName})`}
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg border border-emerald-200 dark:border-emerald-800 space-y-1">
            <div className="font-bold text-emerald-950 dark:text-emerald-100">Contractor Claims Work Complete</div>
            <div className="text-xs text-emerald-900 dark:text-emerald-200">
              "{verifyingWo?.contractorNotes || 'Rehabilitation complete.'}"
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Select Restored Asset Condition Post-Verification:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setImprovedCondition('GOOD')}
                className={`py-2 px-3 rounded-lg font-bold border text-xs flex items-center justify-center transition-colors ${
                  improvedCondition === 'GOOD'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                }`}
              >
                <span>✓ Good (Standard Operational)</span>
              </button>
              <button
                type="button"
                onClick={() => setImprovedCondition('EXCELLENT')}
                className={`py-2 px-3 rounded-lg font-bold border text-xs flex items-center justify-center transition-colors ${
                  improvedCondition === 'EXCELLENT'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                }`}
              >
                <span>★ Excellent (Like-New Restoration)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1.5">
              Official Quality Inspection & Verification Notes <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              placeholder="e.g. Conducted visual and straightedge smoothness test. Density test certificates reviewed. Work order certified complete."
              value={verificationNotes}
              onChange={(e) => setVerificationNotes(e.target.value)}
              className="w-full p-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setVerifyingWo(null)}
            >
              Cancel
            </Button>
            <Button
              variant="success"
              size="sm"
              isLoading={isVerifying}
              onClick={handleVerifyWork}
            >
              Sign-Off & Restore Asset to Operational
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
