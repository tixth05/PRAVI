'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Asset, Inspection, WorkOrder, AuditEvent, ConditionRating } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  Clock, 
  Wrench, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldCheck, 
  FileText, 
  ArrowLeft,
  Upload,
  ExternalLink,
  Layers,
  Sparkles,
  UserCheck,
  Zap,
  Droplet,
  Train,
  GraduationCap
} from 'lucide-react';

interface AssetDetailData extends Asset {
  inspections: Inspection[];
  workOrders: WorkOrder[];
  auditLogs: AuditEvent[];
  linkedProject: any;
  riskAssessment: any;
  lastInspectedAt?: string;
  nextInspectionDue?: string;
  commissionedDate?: string;
  expectedLifeYears?: number;
}

export default function Asset360Page({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const pathname = usePathname();
  const isPortal = pathname?.startsWith('/portal');
  const backLink = isPortal ? '/portal/assets' : '/assets';

  const { currentUser, showToast, refreshKey, triggerRefresh } = useApp();

  const [asset, setAsset] = useState<AssetDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CONDITION' | 'INSPECTIONS' | 'MAINTENANCE' | 'AUDIT'>('OVERVIEW');

  // Condition Upgrade Modal (Field Engineer Verification)
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false);
  const [newCondition, setNewCondition] = useState<ConditionRating>('GOOD');
  const [conditionNotes, setConditionNotes] = useState('');
  const [isUpdatingCondition, setIsUpdatingCondition] = useState(false);

  // New Work Order Modal
  const [isWoModalOpen, setIsWoModalOpen] = useState(false);
  const [woTitle, setWoTitle] = useState('');
  const [woScope, setWoScope] = useState('');
  const [woPriority, setWoPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('HIGH');
  const [woCost, setWoCost] = useState('4500000');
  const [isCreatingWo, setIsCreatingWo] = useState(false);

  const isFieldEngineer = currentUser?.role === 'FIELD_ENGINEER';
  const isGovAdmin = currentUser?.role === 'GOVERNMENT_ADMIN';
  const canUpdateCondition = isFieldEngineer || isGovAdmin;

  const loadAsset = () => {
    setLoading(true);
    fetch(`/api/assets/${id}`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setAsset(json.data);
          setNewCondition(json.data.condition || 'GOOD');
        } else {
          setError(json.error || 'Failed to load asset');
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAsset();
  }, [id, refreshKey]);

  // Handle Condition Verification by Field Engineer
  const handleVerifyCondition = async () => {
    if (!conditionNotes.trim()) {
      showToast('error', 'Validation Error', 'Field Engineer inspection notes and justification are mandatory.');
      return;
    }

    setIsUpdatingCondition(true);
    try {
      const res = await fetch(`/api/assets/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: {
            condition: newCondition,
            lastInspectedAt: new Date().toISOString()
          },
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            role: currentUser.role,
            departmentName: currentUser.departmentName
          }
        })
      });

      const data = await res.json();
      if (data.success) {
        showToast('success', 'Condition Verified', `Asset condition updated to ${newCondition} with Field Engineer sign-off.`);
        setIsConditionModalOpen(false);
        setConditionNotes('');
        triggerRefresh();
        loadAsset();
      } else {
        showToast('error', 'Update Failed', data.error || 'Failed to verify condition');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsUpdatingCondition(false);
    }
  };

  // Handle Create Work Order
  const handleCreateWorkOrder = async () => {
    if (!woTitle.trim() || !woScope.trim()) {
      showToast('error', 'Validation Error', 'Title and scope are required.');
      return;
    }

    setIsCreatingWo(true);
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workOrderData: {
            title: woTitle,
            assetId: id,
            assetName: asset?.name,
            department: asset?.ownerDepartment || 'TRANSPORT_HIGHWAYS',
            priority: woPriority,
            status: 'ASSIGNED',
            scopeOfWork: woScope,
            estimatedCostInr: Number(woCost),
            contractorName: 'Desai Heavy Civil & Highway Infrastructure Ltd.',
            beforePhotos: [
              { id: `bp-${Date.now()}`, url: '/demo/pavement-distress.jpg', caption: 'Initial distress at site' }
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
        showToast('success', 'Work Order Issued', 'Maintenance work order created and assigned to contractor.');
        setIsWoModalOpen(false);
        setWoTitle('');
        setWoScope('');
        triggerRefresh();
        loadAsset();
      } else {
        showToast('error', 'Creation Failed', data.error || 'Failed to create work order');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsCreatingWo(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-16 text-center text-[#5E6B7A]">
        <div className="w-8 h-8 border-3 border-[#17365D] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-sm font-semibold">Loading Asset 360 Profile...</p>
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-[#102A43]">Asset Not Found</h2>
        <p className="text-sm text-[#5E6B7A]">{error || 'The requested infrastructure asset does not exist.'}</p>
        <Link href={backLink} className="inline-block text-sm font-semibold text-[#17365D] hover:underline">
          &larr; Back to Asset Inventory
        </Link>
      </div>
    );
  }

  const formatCrores = (val: number) => `₹ ${(val / 10000000).toFixed(2)} Cr`;
  const formatLakhs = (val: number) => `₹ ${(val / 100000).toFixed(1)} Lakhs`;

  // Cumulative maintenance calculation
  const cumulativeMaintenanceSpend = (asset.workOrders || []).reduce((acc, wo) => acc + (wo.actualCostInr || wo.estimatedCostInr || 0), 0);

  const getConditionColor = (cond: ConditionRating) => {
    switch (cond) {
      case 'EXCELLENT': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'GOOD': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'FAIR': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'POOR': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'CRITICAL': return 'bg-rose-100 text-rose-800 border-rose-300';
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link href={backLink} className="text-xs font-semibold text-[#17365D] hover:underline flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Asset Inventory
        </Link>
        <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded text-[#5E6B7A]">
          Asset ID: {asset.code}
        </span>
      </div>

      {/* Main Asset Header Banner */}
      <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#17365D] bg-[#17365D]/10 px-2.5 py-1 rounded">
                {asset.code}
              </span>
              <span className="text-xs px-2.5 py-1 rounded font-semibold bg-slate-100 text-[#182230]">
                {asset.type.replace(/_/g, ' ')}
              </span>
              <span className={`text-xs px-2.5 py-1 rounded font-bold border ${getConditionColor(asset.condition)}`}>
                Condition: {asset.condition}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-[#5E6B7A]">
                Criticality: <strong className="text-[#102A43]">{asset.criticality}</strong>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#102A43]">
              {asset.name}
            </h1>

            <div className="text-xs text-[#5E6B7A] flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>Department: <strong className="text-[#182230]">{asset.ownerDepartmentName || asset.ownerDepartment}</strong></span>
              <span>&middot;</span>
              <span>Location: <strong className="text-[#182230]">{asset.location?.address || asset.location?.city || 'Gujarat State'}</strong></span>
              {asset.linkedProject && (
                <>
                  <span>&middot;</span>
                  <span>Project: <Link href={isPortal ? `/portal/projects/${asset.linkedProject.id}` : `/projects/${asset.linkedProject.id}`} className="text-[#17365D] font-bold hover:underline">{asset.linkedProject.name} ↗</Link></span>
                </>
              )}
            </div>
          </div>

          {/* Quick Action Button Desk */}
          <div className="shrink-0 flex flex-wrap lg:flex-col gap-2">
            {canUpdateCondition && (
              <Button
                variant="primary"
                size="sm"
                className="bg-[#17365D] hover:bg-[#102A43] text-white"
                icon={<ShieldCheck className="w-4 h-4" />}
                onClick={() => setIsConditionModalOpen(true)}
              >
                Verify Condition
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              icon={<Wrench className="w-4 h-4" />}
              onClick={() => setIsWoModalOpen(true)}
            >
              + Issue Work Order
            </Button>
          </div>
        </div>

        {/* 4 Primary KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-[#EDF2F7]">
          <div className="bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
            <span className="text-[11px] font-semibold text-[#5E6B7A] block">Current Condition</span>
            <strong className="text-base text-[#102A43]">{asset.condition}</strong>
            <span className="text-[10px] text-[#5E6B7A] block mt-0.5">Rating: {asset.condition === 'EXCELLENT' ? '5/5' : asset.condition === 'GOOD' ? '4/5' : asset.condition === 'FAIR' ? '3/5' : asset.condition === 'POOR' ? '2/5' : '1/5'}</span>
          </div>

          <div className="bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
            <span className="text-[11px] font-semibold text-[#5E6B7A] block">Cumulative Maintenance</span>
            <strong className="text-base text-[#102A43]">{formatLakhs(cumulativeMaintenanceSpend)}</strong>
            <span className="text-[10px] text-[#5E6B7A] block mt-0.5">{asset.workOrders?.length || 0} Work Orders</span>
          </div>

          <div className="bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
            <span className="text-[11px] font-semibold text-[#5E6B7A] block">Last Field Inspection</span>
            <strong className="text-base text-[#102A43]">{asset.lastInspectedAt ? new Date(asset.lastInspectedAt).toLocaleDateString() : 'Pending'}</strong>
            <span className="text-[10px] text-[#2E7D32] block mt-0.5">Surveillance Active</span>
          </div>

          <div className="bg-[#F8FAFC] p-3 rounded border border-[#E2E8F0]">
            <span className="text-[11px] font-semibold text-[#5E6B7A] block">Next Scheduled Inspection</span>
            <strong className="text-base text-[#102A43]">{asset.nextInspectionDue || 'Within 90 Days'}</strong>
            <span className="text-[10px] text-[#5E6B7A] block mt-0.5">Quarterly Schedule</span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-[#D8DEE6] gap-2 overflow-x-auto">
        {[
          { key: 'OVERVIEW', label: 'Asset Overview & Specs' },
          { key: 'CONDITION', label: 'Condition & Quality Sign-Off' },
          { key: 'INSPECTIONS', label: `Inspections (${asset.inspections?.length || 0})` },
          { key: 'MAINTENANCE', label: `Work Orders (${asset.workOrders?.length || 0})` },
          { key: 'AUDIT', label: `Asset History (${asset.auditLogs?.length || 0})` },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`pb-3 px-4 text-xs font-bold transition-colors whitespace-nowrap border-b-2 ${
              activeTab === tab.key
                ? 'border-[#17365D] text-[#17365D]'
                : 'border-transparent text-[#5E6B7A] hover:text-[#102A43]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & SPECIFICATIONS */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
              <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                Technical Specifications &amp; Attributes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[#5E6B7A] block text-[11px]">Asset Classification</span>
                  <strong className="text-[#102A43] text-sm">{asset.category} &middot; {asset.type}</strong>
                </div>
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[#5E6B7A] block text-[11px]">Commissioning Date</span>
                  <strong className="text-[#102A43] text-sm">{asset.commissionedDate || '2025-11-20'}</strong>
                </div>
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[#5E6B7A] block text-[11px]">Design Service Life</span>
                  <strong className="text-[#102A43] text-sm">{asset.expectedLifeYears || 25} Years</strong>
                </div>
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <span className="text-[#5E6B7A] block text-[11px]">Custodian Officer</span>
                  <strong className="text-[#102A43] text-sm">{asset.responsiblePerson || 'Executive Engineer (R&B)'}</strong>
                </div>
              </div>

              {/* Type-Specific Dynamic Attributes */}
              {asset.attributes && Object.keys(asset.attributes).length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-[#5E6B7A] uppercase mb-2">Category Engineering Parameters</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {Object.entries(asset.attributes).map(([k, v]) => (
                      <div key={k} className="flex justify-between py-1.5 px-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
                        <span className="text-[#5E6B7A] capitalize">{k.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
                        <strong className="text-[#182230] font-mono">{String(v)}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Geographic Context */}
            <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#17365D]" />
                Geographic Location &amp; Coordinates
              </h3>
              <p className="text-xs text-[#5E6B7A]">
                Physical address: <strong>{asset.location?.address}</strong>, {asset.location?.city}, {asset.location?.state}
              </p>
              {asset.location?.coordinates && (
                <div className="p-3 bg-blue-50/50 rounded border border-blue-200 text-xs flex items-center justify-between">
                  <div>
                    GPS Coordinates: <strong className="font-mono">{asset.location.coordinates[0]}, {asset.location.coordinates[1]}</strong>
                  </div>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${asset.location.coordinates[0]}&mlon=${asset.location.coordinates[1]}#map=16/${asset.location.coordinates[0]}/${asset.location.coordinates[1]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#17365D] font-bold hover:underline flex items-center gap-1"
                  >
                    Open in Maps ↗
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Risk Analysis */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
              <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                Risk &amp; Vulnerability Matrix
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-[#5E6B7A]">Composite Risk Score:</span>
                  <strong className="font-bold text-[#102A43]">{asset.riskAssessment?.overallScore || asset.riskScore || 45} / 100</strong>
                </div>
                <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      (asset.riskScore || 45) > 70 ? 'bg-red-600' :
                      (asset.riskScore || 45) > 40 ? 'bg-amber-500' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${asset.riskScore || 45}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#5E6B7A] pt-1">
                  Risk Level: <strong className="text-[#102A43]">{asset.risk || 'MEDIUM'}</strong>
                </div>
              </div>

              {asset.riskAssessment?.factors && (
                <div className="space-y-2 pt-2 border-t border-[#EDF2F7]">
                  <span className="text-[11px] font-bold text-[#5E6B7A] uppercase block">Contributing Factors</span>
                  {asset.riskAssessment.factors.map((f: any, idx: number) => (
                    <div key={idx} className="p-2 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                      <div className="font-semibold text-[#182230]">{f.factor} (+{f.scoreContribution} pts)</div>
                      <div className="text-[11px] text-[#5E6B7A] mt-0.5">{f.details}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CONDITION & QUALITY VERIFICATION */}
      {activeTab === 'CONDITION' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#102A43]">
                Field Engineer Quality Sign-Off &amp; Condition Rating
              </h3>
              <p className="text-xs text-[#5E6B7A]">
                Condition ratings cannot be self-updated. A certified Field Engineer must conduct visual or non-destructive testing before condition upgrade.
              </p>
            </div>
            {canUpdateCondition && (
              <Button
                variant="primary"
                size="sm"
                className="bg-[#17365D] hover:bg-[#102A43] text-white"
                icon={<ShieldCheck className="w-4 h-4" />}
                onClick={() => setIsConditionModalOpen(true)}
              >
                Sign Off Condition
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {(['EXCELLENT', 'GOOD', 'FAIR', 'POOR', 'CRITICAL'] as ConditionRating[]).map((cond) => {
              const isCurrent = asset.condition === cond;
              return (
                <div
                  key={cond}
                  className={`p-4 rounded-lg border text-center transition-all ${
                    isCurrent
                      ? 'border-[#17365D] bg-[#17365D]/5 ring-2 ring-[#17365D]/20'
                      : 'border-slate-200 bg-white opacity-70'
                  }`}
                >
                  <div className="text-xs font-bold text-[#102A43]">{cond}</div>
                  <div className="text-[10px] text-[#5E6B7A] mt-1">
                    {cond === 'EXCELLENT' && 'Brand new / Fully restored'}
                    {cond === 'GOOD' && 'Normal operational wear'}
                    {cond === 'FAIR' && 'Serviceable with minor wear'}
                    {cond === 'POOR' && 'Maintenance needed'}
                    {cond === 'CRITICAL' && 'Immediate safety risk'}
                  </div>
                  {isCurrent && (
                    <span className="mt-2 inline-block px-2 py-0.5 text-[9px] font-black uppercase rounded bg-[#17365D] text-white">
                      Current
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded bg-slate-50 border border-slate-200 text-xs text-[#5E6B7A] space-y-1">
            <strong className="text-[#102A43]">Statutory Quality Policy:</strong>
            <p>
              In accordance with Gujarat Infrastructure Quality Norms 2024, post-maintenance restorations require core-drill density testing (for highways) or pressure leakage test (for pipelines) prior to upgrading condition from POOR to EXCELLENT.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: INSPECTION HISTORY */}
      {activeTab === 'INSPECTIONS' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] overflow-x-auto shadow-xs">
          <div className="p-4 border-b border-[#D8DEE6] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102A43]">Field Surveillance Inspection Records</h3>
            <Link href="/portal/inspections">
              <Button variant="outline" size="sm">Inspection Desk &rarr;</Button>
            </Link>
          </div>

          {(!asset.inspections || asset.inspections.length === 0) ? (
            <div className="p-8 text-center text-xs text-[#5E6B7A]">No inspection records filed yet for this asset.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#D8DEE6] text-[#5E6B7A] font-bold uppercase">
                <tr>
                  <th className="py-3 px-4">Inspection ID</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Field Inspector</th>
                  <th className="py-3 px-4">Observed Condition</th>
                  <th className="py-3 px-4">Defects / Scope</th>
                  <th className="py-3 px-4">Follow-Up Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {asset.inspections.map((insp) => (
                  <tr key={insp.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono font-bold text-[#17365D]">{insp.code || insp.id}</td>
                    <td className="py-3 px-4 text-[#182230]">{insp.inspectionDate}</td>
                    <td className="py-3 px-4">{insp.inspectorName}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getConditionColor(insp.conditionRating || insp.overallCondition || 'GOOD')}`}>
                        {insp.conditionRating || insp.overallCondition || 'GOOD'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#5E6B7A] max-w-xs truncate">{insp.notes || 'Routine surveillance'}</td>
                    <td className="py-3 px-4 text-[#182230] font-medium">{insp.recommendedAction || 'None'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 4: MAINTENANCE & WORK ORDERS */}
      {activeTab === 'MAINTENANCE' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] overflow-x-auto shadow-xs">
          <div className="p-4 border-b border-[#D8DEE6] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102A43]">Maintenance History &amp; Work Orders</h3>
            <Button variant="primary" size="sm" onClick={() => setIsWoModalOpen(true)}>
              + Issue Work Order
            </Button>
          </div>

          {(!asset.workOrders || asset.workOrders.length === 0) ? (
            <div className="p-8 text-center text-xs text-[#5E6B7A]">No maintenance work orders recorded.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#D8DEE6] text-[#5E6B7A] font-bold uppercase">
                <tr>
                  <th className="py-3 px-4">WO Code</th>
                  <th className="py-3 px-4">Title &amp; Scope</th>
                  <th className="py-3 px-4">Contractor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Cost</th>
                  <th className="py-3 px-4">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {asset.workOrders.map((wo) => (
                  <tr key={wo.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono font-bold text-[#17365D]">{wo.code || wo.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#102A43]">{wo.title}</div>
                      <div className="text-[11px] text-[#5E6B7A] max-w-sm truncate">{wo.scopeOfWork}</div>
                    </td>
                    <td className="py-3 px-4">{wo.contractorName}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={wo.status} size="sm" />
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#182230]">
                      {formatLakhs(wo.actualCostInr || wo.estimatedCostInr || 0)}
                    </td>
                    <td className="py-3 px-4">
                      {wo.status === 'VERIFIED' ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified by QA
                        </span>
                      ) : wo.status === 'COMPLETED' ? (
                        <span className="text-amber-700 font-bold">Awaiting Field QA</span>
                      ) : (
                        <span className="text-[#5E6B7A]">In Progress</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 5: AUDIT TRAIL / ASSET HISTORY */}
      {activeTab === 'AUDIT' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
            Immutable Asset History &amp; Decision Provenance
          </h3>

          {(!asset.auditLogs || asset.auditLogs.length === 0) ? (
            <div className="p-8 text-center text-xs text-[#5E6B7A]">No audit events logged yet.</div>
          ) : (
            <div className="space-y-3">
              {asset.auditLogs.map((log) => (
                <div key={log.id} className="p-3 rounded bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#102A43]">{log.action.replace(/_/g, ' ')}</span>
                    <span className="text-[#5E6B7A] font-mono text-[11px]">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="text-[#5E6B7A]">{log.details}</div>
                  <div className="text-[11px] text-[#17365D] pt-1">
                    Actor: <strong>{log.actorName}</strong> ({log.actorRole})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: Field Engineer Condition Verification */}
      <Modal
        isOpen={isConditionModalOpen}
        onClose={() => setIsConditionModalOpen(false)}
        title="Field Quality Sign-Off & Condition Verification"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#5E6B7A]">
            Field engineers certify structural condition after conducting field surveillance and verifying contractor rectification proof.
          </p>

          <div>
            <label className="block text-xs font-bold text-[#102A43] mb-1">
              Verified Condition Rating:
            </label>
            <select
              value={newCondition}
              onChange={(e) => setNewCondition(e.target.value as ConditionRating)}
              className="w-full text-xs p-2.5 rounded border border-[#D8DEE6] bg-white font-bold"
            >
              <option value="EXCELLENT">EXCELLENT (Rehabilitated / Defect-free)</option>
              <option value="GOOD">GOOD (Sound structural integrity)</option>
              <option value="FAIR">FAIR (Standard operational wear)</option>
              <option value="POOR">POOR (Surface wear / Distress noted)</option>
              <option value="CRITICAL">CRITICAL (Safety hazard / Emergency)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#102A43] mb-1">
              Field Verification Notes &amp; Test Results (Mandatory):
            </label>
            <textarea
              rows={3}
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              placeholder="e.g. Visual surveillance conducted on 28/09/2026. Wearing course restored, bitumen density test compliant with IRC:37. Condition verified as EXCELLENT."
              className="w-full text-xs p-2.5 rounded border border-[#D8DEE6] focus:border-[#17365D] outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#EDF2F7]">
            <Button variant="outline" size="sm" onClick={() => setIsConditionModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isUpdatingCondition}
              className="bg-[#17365D] hover:bg-[#102A43] text-white"
              onClick={handleVerifyCondition}
            >
              Confirm &amp; Sign Off
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL 2: Create Work Order */}
      <Modal
        isOpen={isWoModalOpen}
        onClose={() => setIsWoModalOpen(false)}
        title="Issue Maintenance Work Order"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#102A43] mb-1">Work Order Title:</label>
            <input
              type="text"
              value={woTitle}
              onChange={(e) => setWoTitle(e.target.value)}
              placeholder="e.g. Surface Regrading & Crack Sealing"
              className="w-full text-xs p-2.5 rounded border border-[#D8DEE6] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#102A43] mb-1">Scope of Work:</label>
            <textarea
              rows={3}
              value={woScope}
              onChange={(e) => setWoScope(e.target.value)}
              placeholder="Detailed description of rectification works to be executed by maintenance contractor..."
              className="w-full text-xs p-2.5 rounded border border-[#D8DEE6] outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#102A43] mb-1">Priority:</label>
              <select
                value={woPriority}
                onChange={(e) => setWoPriority(e.target.value as any)}
                className="w-full text-xs p-2 rounded border border-[#D8DEE6] bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical / Emergency</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#102A43] mb-1">Sanctioned Cost (₹):</label>
              <input
                type="number"
                value={woCost}
                onChange={(e) => setWoCost(e.target.value)}
                className="w-full text-xs p-2 rounded border border-[#D8DEE6] outline-none font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#EDF2F7]">
            <Button variant="outline" size="sm" onClick={() => setIsWoModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isCreatingWo}
              className="bg-[#17365D] hover:bg-[#102A43] text-white"
              onClick={handleCreateWorkOrder}
            >
              Issue Work Order
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
