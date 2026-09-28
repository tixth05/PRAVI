'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Project, Dependency, Approval, AuditEvent, Asset, Tender, Inspection, WorkOrder } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { 
  Building2, 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  TrendingUp, 
  DollarSign, 
  Wrench, 
  ShieldCheck, 
  ArrowLeft,
  ExternalLink,
  Upload,
  UserCheck,
  Trophy,
  Briefcase,
  HardHat,
  ChevronRight,
  Eye,
  AlertCircle
} from 'lucide-react';

interface Project360Data extends Project {
  dependencies: Dependency[];
  approvals: Approval[];
  linkedAssets: Asset[];
  auditLogs: AuditEvent[];
}

export default function Project360Page({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();
  const { currentUser, showToast, refreshKey, triggerRefresh } = useApp();

  const [project, setProject] = useState<Project360Data | null>(null);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'FINANCIALS' | 'MILESTONES' | 'CLEARANCES' | 'TENDER' | 'CONSTRUCTION' | 'INSPECTIONS' | 'ASSETS' | 'DOCUMENTS' | 'AUDIT'
  >('OVERVIEW');

  // Single-action approval state for authorized officers
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [isProcessingApproval, setIsProcessingApproval] = useState(false);

  // Awarding state
  const [awardingTenderId, setAwardingTenderId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/projects/${id}`);
      const json = await res.json();
      if (json.success && json.data) {
        setProject(json.data);
      } else {
        setError(json.error || 'Project not found');
      }

      // Fetch related tenders, inspections, work orders
      const [tRes, iRes, mRes] = await Promise.all([
        fetch('/api/tenders').then(r => r.json()).catch(() => ({ data: [] })),
        fetch('/api/inspections').then(r => r.json()).catch(() => ({ data: [] })),
        fetch('/api/maintenance').then(r => r.json()).catch(() => ({ data: [] })),
      ]);

      if (tRes.success && tRes.data) {
        setTenders(tRes.data.filter((t: Tender) => t.projectId === id));
      }
      if (iRes.success && iRes.data) {
        setInspections(iRes.data.filter((i: Inspection) => i.projectId === id || (json.data?.linkedAssetIds || []).includes(i.assetId)));
      }
      if (mRes.success && mRes.data) {
        setWorkOrders(mRes.data.filter((w: WorkOrder) => (json.data?.linkedAssetIds || []).includes(w.assetId)));
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, refreshKey]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-16 text-center text-[#5E6B7A]">
        <div className="w-8 h-8 border-3 border-[#17365D] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-sm font-semibold">Loading Project 360 Operational Intelligence...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-2xl font-bold text-[#102A43]">Project Not Found</h2>
        <p className="text-sm text-[#5E6B7A]">{error || 'The requested infrastructure project does not exist.'}</p>
        <Link href="/portal/projects" className="inline-block text-sm font-semibold text-[#17365D] hover:underline">
          &larr; Back to Project Portfolio
        </Link>
      </div>
    );
  }

  // Format currency helpers
  const formatCrores = (val: number) => `₹ ${(val / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Cr`;
  const formatLakhs = (val: number) => `₹ ${(val / 100000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} L`;

  // Financial metrics
  const sanctionedBudget = project.estimatedBudgetInr || 0;
  const spentBudget = project.spentBudgetInr || 0;
  const committedBudget = Math.round(sanctionedBudget * 0.88);
  const remainingBudget = Math.max(0, sanctionedBudget - spentBudget);
  const utilizationPercent = sanctionedBudget > 0 ? Math.round((spentBudget / sanctionedBudget) * 100) : 0;
  const varianceInr = spentBudget > sanctionedBudget ? spentBudget - sanctionedBudget : 0;

  // Stages & Progress Calculation
  const stage = project.lifecycleStage;
  const isApprovals = stage === 'APPROVALS_DEPENDENCIES' || stage === 'DESIGN';
  const isProcure = stage === 'PROCURE' || stage === 'TENDER';
  const isConstruction = stage === 'BUILD_INSTALL' || stage === 'AWARDED';
  const isInspection = stage === 'INSPECT_TEST' || stage === 'INSPECT_MONITOR';
  const isComplete = stage === 'OPERATE' || stage === 'COMMISSION' || stage === 'MAINTAIN_REPAIR';

  const pendingApprovals = (project.approvals || []).filter(a => a.status === 'PENDING');
  const hasActiveBlocker = pendingApprovals.some(a => a.isBlocking);

  // Check if current user is authorized to approve any pending clearance
  const myActionableApproval = pendingApprovals.find(a => 
    currentUser.role === 'GOVERNMENT_ADMIN' ||
    (currentUser.role === 'DEPARTMENT_OFFICER' && (currentUser.department === a.department || currentUser.department === 'ADMIN'))
  );

  // Associated tender
  const primaryTender = tenders[0];

  // Role permissions
  const isContractor = currentUser.role === 'CONTRACTOR';
  const isGovAdmin = currentUser.role === 'GOVERNMENT_ADMIN';
  const isDeptOfficer = currentUser.role === 'DEPARTMENT_OFFICER';
  const isAuthorizedOfficer = isGovAdmin || (isDeptOfficer && (currentUser.department === 'TRANSPORT_HIGHWAYS' || currentUser.department === 'ADMIN' || currentUser.department === project.ownerDepartment));
  const isFieldEngineer = currentUser.role === 'FIELD_ENGINEER';

  // Handle Statutory Approval Decision
  const handleApprovalDecision = async (approvalId: string, decision: 'APPROVED' | 'CHANGES_REQUESTED' | 'REJECTED') => {
    setIsProcessingApproval(true);
    try {
      const res = await fetch(`/api/approvals/${approvalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          notes: approvalNotes.trim() || `Clearance ${decision.toLowerCase()} by ${currentUser.name} (${currentUser.departmentName}).`,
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
        showToast('success', 'Clearance Registered', `Statutory approval marked as ${decision}. Project progressed automatically.`);
        setSelectedApproval(null);
        setApprovalNotes('');
        triggerRefresh();
        loadData();
      } else {
        showToast('error', 'Error', data.error || 'Failed to record decision');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsProcessingApproval(false);
    }
  };

  // Handle Contract Award
  const handleAwardTender = async (tenderId: string, applicationId: string, contractorName: string) => {
    const confirmed = window.confirm(
      `Confirm awarding EPC contract for ${project.name} to ${contractorName}?\n\nThis will advance the project to Construction Stage.`
    );
    if (!confirmed) return;

    setAwardingTenderId(applicationId);
    try {
      const res = await fetch(`/api/tenders/${tenderId}/award`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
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
        showToast('success', 'Contract Awarded', `Contract awarded to ${contractorName}! Construction initiated.`);
        triggerRefresh();
        loadData();
      } else {
        showToast('error', 'Award Failed', data.error || 'Failed to award contract');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setAwardingTenderId(null);
    }
  };

  // Horizontal Progression Steps
  const progressSteps = [
    { label: 'Request', state: 'DONE' },
    { label: 'Review', state: 'DONE' },
    { 
      label: 'Clearances', 
      state: hasActiveBlocker ? 'CURRENT' : (isProcure || isConstruction || isInspection || isComplete) ? 'DONE' : 'CURRENT' 
    },
    { 
      label: 'Sanction', 
      state: (isProcure || isConstruction || isInspection || isComplete) ? 'DONE' : hasActiveBlocker ? 'BLOCKED' : 'CURRENT' 
    },
    { 
      label: 'Tender', 
      state: isProcure ? 'CURRENT' : (isConstruction || isInspection || isComplete) ? 'DONE' : 'PENDING' 
    },
    { 
      label: 'Award', 
      state: (primaryTender?.status === 'AWARDED' || isConstruction || isInspection || isComplete) ? 'DONE' : isProcure ? 'CURRENT' : 'PENDING' 
    },
    { 
      label: 'Construction', 
      state: isConstruction ? 'CURRENT' : (isInspection || isComplete) ? 'DONE' : 'PENDING' 
    },
    { 
      label: 'Inspection', 
      state: isInspection ? 'CURRENT' : isComplete ? 'DONE' : 'PENDING' 
    },
    { 
      label: 'Completion', 
      state: isComplete ? 'DONE' : 'PENDING' 
    },
    { 
      label: 'Asset Reg', 
      state: project.linkedAssetIds?.length > 0 ? 'DONE' : isComplete ? 'CURRENT' : 'PENDING' 
    },
    { 
      label: 'Maintenance', 
      state: workOrders.length > 0 ? 'CURRENT' : isComplete ? 'CURRENT' : 'PENDING' 
    }
  ];

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link href="/portal/projects" className="text-xs font-semibold text-[#17365D] hover:underline flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Project Portfolio
        </Link>
        <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded text-[#5E6B7A]">
          Project Code: {project.code}
        </span>
      </div>

      {/* Main Project Header Banner */}
      <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#17365D] bg-[#17365D]/10 px-2.5 py-1 rounded">
                {project.code}
              </span>
              <span className="text-xs px-2.5 py-1 rounded font-semibold bg-slate-100 text-[#182230]">
                {project.category}
              </span>
              <StatusBadge status={project.status} size="sm" />
              {project.health === 'HEALTHY' ? (
                <span className="text-xs px-2.5 py-0.5 rounded font-bold bg-[#2E7D32]/10 text-[#2E7D32]">
                  On Track
                </span>
              ) : project.health === 'NEEDS_ATTENTION' ? (
                <span className="text-xs px-2.5 py-0.5 rounded font-bold bg-[#D99A2B]/10 text-[#A15C00]">
                  At Risk / Clearances Pending
                </span>
              ) : (
                <span className="text-xs px-2.5 py-0.5 rounded font-bold bg-[#B42318]/10 text-[#B42318]">
                  Critical / Blocked
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-[#102A43]">
              {project.name}
            </h1>

            <p className="text-sm text-[#5E6B7A] leading-relaxed max-w-4xl">
              {project.description}
            </p>

            <div className="text-xs text-[#5E6B7A] flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
              <span>Sponsoring: <strong className="text-[#182230]">{project.sponsoringDepartmentName || project.ownerDepartmentName}</strong></span>
              <span>&middot;</span>
              <span>Executing: <strong className="text-[#182230]">{project.ownerDepartmentName}</strong></span>
              <span>&middot;</span>
              <span>Project Manager: <strong className="text-[#182230]">{project.projectManager}</strong></span>
              <span>&middot;</span>
              <span>Target: <strong className={new Date(project.targetCompletionDate) < new Date() ? 'text-red-700 font-bold' : 'text-[#182230]'}>{project.targetCompletionDate}</strong></span>
            </div>
          </div>

          {/* Quick Metrics Badge */}
          <div className="shrink-0 flex flex-col gap-2 min-w-[220px] bg-[#F8FAFC] p-4 rounded-lg border border-[#E2E8F0]">
            <div className="text-xs text-[#5E6B7A]">Sanctioned Capital Budget</div>
            <div className="text-2xl font-bold text-[#102A43] font-mono">
              {formatCrores(sanctionedBudget)}
            </div>
            <div className="text-[11px] text-[#5E6B7A]">
              Spent to Date: <strong className="text-[#182230]">{formatCrores(spentBudget)}</strong> ({utilizationPercent}%)
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden mt-1">
              <div 
                className="bg-[#17365D] h-full"
                style={{ width: `${Math.min(100, utilizationPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Dynamic Contextual Action Banner */}
        {myActionableApproval && (
          <div className="p-4 rounded-lg bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#A15C00]">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Action Required from {currentUser.departmentName || currentUser.role}:
              </div>
              <div className="text-xs text-[#102A43] font-semibold">
                {myActionableApproval.title} ({myActionableApproval.code})
              </div>
              <p className="text-[11px] text-[#5E6B7A]">
                This statutory clearance is on the critical path. Signing off unlocks e-tendering and capital sanction.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              className="bg-[#17365D] hover:bg-[#102A43] text-white shrink-0"
              onClick={() => {
                setSelectedApproval(myActionableApproval);
                setActiveTab('CLEARANCES');
              }}
            >
              Sign Off Clearance Now
            </Button>
          </div>
        )}

        {/* HORIZONTAL PROGRESS TRACKER (ZERO MANUAL ADVANCE BUTTON) */}
        <div className="pt-4 border-t border-[#EDF2F7] space-y-2">
          <div className="flex items-center justify-between text-xs text-[#5E6B7A]">
            <span className="font-bold uppercase tracking-wider text-[#102A43]">Project Progress Pipeline</span>
            <span>Current Step: <strong className="text-[#17365D]">{stage?.replace(/_/g, ' ')}</strong></span>
          </div>

          <div className="overflow-x-auto pb-2">
            <div className="flex items-center min-w-[850px] justify-between relative">
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-0.5 bg-slate-200 -z-0" />
              {progressSteps.map((step, idx) => {
                const isDone = step.state === 'DONE';
                const isCurrent = step.state === 'CURRENT';
                const isBlocked = step.state === 'BLOCKED';

                return (
                  <div key={idx} className="flex flex-col items-center relative z-10 bg-white px-1">
                    <div 
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isDone ? 'bg-[#2E7D32] text-white' :
                        isCurrent ? 'bg-[#17365D] text-white ring-4 ring-[#17365D]/20 animate-pulse' :
                        isBlocked ? 'bg-[#B42318] text-white' :
                        'bg-slate-200 text-[#5E6B7A]'
                      }`}
                    >
                      {isDone ? '✓' : idx + 1}
                    </div>
                    <span className={`text-[10px] font-semibold mt-1 whitespace-nowrap ${
                      isCurrent ? 'text-[#17365D] font-bold' :
                      isBlocked ? 'text-[#B42318] font-bold' :
                      isDone ? 'text-[#2E7D32]' : 'text-[#5E6B7A]'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#D8DEE6] gap-2 overflow-x-auto">
        {[
          { key: 'OVERVIEW', label: 'Overview' },
          { key: 'FINANCIALS', label: 'Financials & Variance' },
          { key: 'MILESTONES', label: 'Milestones & Progress' },
          { key: 'CLEARANCES', label: `Clearances (${project.approvals?.length || 0})` },
          { key: 'TENDER', label: `Procurement (${tenders.length})` },
          { key: 'CONSTRUCTION', label: 'Construction' },
          { key: 'INSPECTIONS', label: `Inspections (${inspections.length})` },
          { key: 'ASSETS', label: `Assets (${project.linkedAssets?.length || 0})` },
          { key: 'DOCUMENTS', label: 'Documents' },
          { key: 'AUDIT', label: `Audit Trail (${project.auditLogs?.length || 0})` },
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

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
              <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                Corridor Alignment &amp; Geographic Context
              </h3>
              <p className="text-xs text-[#5E6B7A] leading-relaxed">
                Designated Highway Alignment Corridor: <strong className="text-[#102A43]">{project.location?.corridor}</strong>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
                  <span className="text-[#5E6B7A] block text-[11px]">Start Coordinates (Chainage 0+000)</span>
                  <strong className="font-mono text-[#102A43]">{project.location?.startCoordinates?.join(', ') || '23.0338, 72.5850'}</strong>
                </div>
                <div className="p-3 bg-[#F8FAFC] rounded border border-[#E2E8F0]">
                  <span className="text-[#5E6B7A] block text-[11px]">End Coordinates (Chainage Terminus)</span>
                  <strong className="font-mono text-[#102A43]">{project.location?.endCoordinates?.join(', ') || '23.2156, 72.6369'}</strong>
                </div>
              </div>
              <div className="pt-2">
                <a
                  href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(project.location?.corridor || project.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[#17365D] hover:underline flex items-center gap-1"
                >
                  <MapPin className="w-3.5 h-3.5 text-rose-500" /> View Live Corridor on OpenStreetMap ↗
                </a>
              </div>
            </div>

            {/* Linked Infrastructure Assets */}
            <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                  Linked Infrastructure Assets ({project.linkedAssets?.length || 0})
                </h3>
                <Link href="/portal/assets" className="text-xs text-[#17365D] font-bold hover:underline">
                  All Assets &rarr;
                </Link>
              </div>

              {(!project.linkedAssets || project.linkedAssets.length === 0) ? (
                <div className="text-xs text-[#5E6B7A]">No assets registered yet.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.linkedAssets.map(ast => (
                    <Link
                      key={ast.id}
                      href={`/portal/assets/${ast.id}`}
                      className="p-3 rounded-lg border border-slate-200 hover:border-[#17365D] bg-[#F8FAFC] transition-colors block space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#17365D]">{ast.code}</span>
                        <StatusBadge status={ast.condition} size="sm" />
                      </div>
                      <div className="font-bold text-xs text-[#102A43]">{ast.name}</div>
                      <div className="text-[11px] text-[#5E6B7A]">{ast.type.replace(/_/g, ' ')} &middot; {ast.ownerDepartmentName}</div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Key Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-3 shadow-xs text-xs">
              <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider pb-1 border-b border-[#EDF2F7]">
                Executive Summary
              </h3>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#5E6B7A]">Category</span>
                <strong className="text-[#102A43]">{project.category}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#5E6B7A]">Start Date</span>
                <strong className="text-[#102A43]">{project.startDate}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#5E6B7A]">Target Completion</span>
                <strong className="text-[#102A43]">{project.targetCompletionDate}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-[#5E6B7A]">Executing Engineer</span>
                <strong className="text-[#102A43]">{project.projectManager}</strong>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#5E6B7A]">Statutory Clearances</span>
                <strong className={hasActiveBlocker ? 'text-amber-700' : 'text-emerald-700'}>
                  {project.approvals?.filter(a => a.status === 'APPROVED').length} / {project.approvals?.length || 0} Complete
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FINANCIALS & BUDGET VARIANCE */}
      {activeTab === 'FINANCIALS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs">
              <span className="text-[11px] font-bold text-[#5E6B7A] uppercase block">Sanctioned Budget</span>
              <strong className="text-2xl text-[#102A43] font-mono">{formatCrores(sanctionedBudget)}</strong>
              <span className="text-[10px] text-[#2E7D32] block mt-1">Admin Approval Executed</span>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs">
              <span className="text-[11px] font-bold text-[#5E6B7A] uppercase block">Committed Outlay</span>
              <strong className="text-2xl text-[#102A43] font-mono">{formatCrores(committedBudget)}</strong>
              <span className="text-[10px] text-[#5E6B7A] block mt-1">Contractual Commitments</span>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs">
              <span className="text-[11px] font-bold text-[#5E6B7A] uppercase block">Actual Expenditure</span>
              <strong className="text-2xl text-[#102A43] font-mono">{formatCrores(spentBudget)}</strong>
              <span className="text-[10px] text-[#5E6B7A] block mt-1">Utilized: {utilizationPercent}%</span>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs">
              <span className="text-[11px] font-bold text-[#5E6B7A] uppercase block">Remaining Balance</span>
              <strong className="text-2xl text-[#17365D] font-mono">{formatCrores(remainingBudget)}</strong>
              <span className="text-[10px] text-[#5E6B7A] block mt-1">Unencumbered Funds</span>
            </div>
          </div>

          {/* Budget Variance Alert if applicable */}
          {varianceInr > 0 && (
            <div className="p-4 rounded-lg bg-rose-50 border border-rose-300 text-xs text-rose-900 space-y-1">
              <div className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 text-rose-600" /> Cost Overrun Alert
              </div>
              <p>
                Expenditure has exceeded original sanctioned outlay by <strong>{formatCrores(varianceInr)}</strong>. Revised administrative sanction pending High-Powered Committee approval.
              </p>
            </div>
          )}

          {/* Budget Variation Ledger */}
          <div className="bg-white rounded-lg border border-[#D8DEE6] overflow-x-auto shadow-xs">
            <div className="p-4 border-b border-[#D8DEE6]">
              <h3 className="text-sm font-bold text-[#102A43]">Budget Allocation &amp; Variation Orders</h3>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#D8DEE6] text-[#5E6B7A] font-bold uppercase">
                <tr>
                  <th className="py-3 px-4">Event / Sanction Order</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Sanctioning Authority</th>
                  <th className="py-3 px-4">Original Amount</th>
                  <th className="py-3 px-4">Revised Amount</th>
                  <th className="py-3 px-4">Variance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                <tr>
                  <td className="py-3 px-4 font-bold text-[#102A43]">Original Technical Sanction (TS)</td>
                  <td className="py-3 px-4 text-[#5E6B7A]">{project.startDate}</td>
                  <td className="py-3 px-4">Finance Dept, GoG</td>
                  <td className="py-3 px-4 font-mono">{formatCrores(sanctionedBudget)}</td>
                  <td className="py-3 px-4 font-mono">{formatCrores(sanctionedBudget)}</td>
                  <td className="py-3 px-4 text-[#2E7D32] font-semibold">Baseline</td>
                </tr>
                {primaryTender?.awardedAmountInr && (
                  <tr>
                    <td className="py-3 px-4 font-bold text-[#102A43]">EPC Contract Award Outlay</td>
                    <td className="py-3 px-4 text-[#5E6B7A]">{primaryTender.awardedAt || 'Recent'}</td>
                    <td className="py-3 px-4">R&amp;B Tender Committee</td>
                    <td className="py-3 px-4 font-mono">{formatCrores(sanctionedBudget)}</td>
                    <td className="py-3 px-4 font-mono">{formatCrores(primaryTender.awardedAmountInr)}</td>
                    <td className="py-3 px-4 text-[#2E7D32] font-semibold">
                      - {formatCrores(Math.max(0, sanctionedBudget - primaryTender.awardedAmountInr))} (Savings)
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MILESTONES & PHYSICAL PROGRESS */}
      {activeTab === 'MILESTONES' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-[#102A43]">Physical Milestones &amp; Work Fronts</h3>
              <p className="text-xs text-[#5E6B7A]">Progress tracking aligned to IRC EPC contract schedule.</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-[#5E6B7A] block">Cumulative Physical Progress</span>
              <strong className="text-2xl font-bold text-[#17365D]">
                {isComplete ? '100%' : isConstruction ? '68%' : isProcure ? '35%' : '15%'}
              </strong>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { name: 'Topographical Survey & Geotechnical Soil Investigation', progress: 100, date: 'Completed' },
              { name: 'Statutory Railway ROB GAD Clearance (#WR-BR-2026/89)', progress: hasActiveBlocker ? 70 : 100, date: hasActiveBlocker ? 'Pending WR Sign-off' : 'Approved' },
              { name: 'Underground Water Pipeline Relocation (Kotarpur Section)', progress: 100, date: 'Completed' },
              { name: 'Civil Subgrade & Earthworks (Km 0+000 to Km 42+600)', progress: isConstruction || isComplete ? 100 : 0, date: isConstruction ? 'Verified' : 'Pending Award' },
              { name: 'ROB Pier Castings & Track Span Launching', progress: isConstruction ? 85 : 0, date: isConstruction ? 'In Progress' : 'Pending' },
              { name: 'Bituminous Paving (Dense Bituminous Macadam + BC)', progress: isComplete ? 100 : isConstruction ? 40 : 0, date: isComplete ? 'Complete' : 'Scheduled' },
              { name: 'Highway Lighting, Signage & Intelligent Transport Systems (ITS)', progress: isComplete ? 100 : 0, date: 'Final Stage' },
            ].map((m, idx) => (
              <div key={idx} className="p-3 rounded-lg border border-slate-200 bg-[#F8FAFC] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#102A43]">{m.name}</span>
                  <span className="font-mono font-bold text-[#17365D]">{m.progress}% &middot; {m.date}</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div className="bg-[#17365D] h-full" style={{ width: `${m.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CLEARANCES & STATUTORY NOCs */}
      {activeTab === 'CLEARANCES' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#102A43]">
                  Mandatory Statutory Clearances &amp; NOC Pipeline
                </h3>
                <p className="text-xs text-[#5E6B7A]">
                  Cross-departmental clearances must be authorized by designated officers before work fronts unlock.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {(project.approvals || []).map((app) => {
                const isApproved = app.status === 'APPROVED';
                const isPending = app.status === 'PENDING';
                const canIAct = isPending && (
                  currentUser.role === 'GOVERNMENT_ADMIN' ||
                  (currentUser.role === 'DEPARTMENT_OFFICER' && (currentUser.department === app.department || currentUser.department === 'ADMIN'))
                );

                return (
                  <div
                    key={app.id}
                    className={`p-4 rounded-lg border transition-all ${
                      isApproved ? 'bg-emerald-50/40 border-emerald-300' :
                      app.isBlocking ? 'bg-amber-50/40 border-amber-300' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#102A43]">{app.title}</span>
                          <StatusBadge status={app.status} size="sm" />
                          {app.isBlocking && isPending && (
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-rose-600 text-white">
                              Critical Blocker
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#5E6B7A]">
                          Code: <strong className="font-mono text-[#182230]">{app.code}</strong> &middot; Department: <strong className="text-[#182230]">{app.department}</strong>
                        </div>
                        <div className="text-xs text-[#5E6B7A]">
                          Assigned Officer: <strong className="text-[#102A43]">{app.assignedOfficerName || 'Designated Clearance Officer'}</strong>
                        </div>
                        {app.decisionNotes && (
                          <div className="text-[11px] text-[#17365D] bg-white p-2 rounded border border-slate-200 mt-1">
                            Decision Note: {app.decisionNotes}
                          </div>
                        )}
                      </div>

                      {/* Authorized Single-Action Decision Button */}
                      {canIAct && (
                        <div className="shrink-0 flex items-center gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            className="bg-[#2E7D32] hover:bg-[#1E5622] text-white font-bold"
                            icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                            isLoading={isProcessingApproval && selectedApproval?.id === app.id}
                            onClick={() => handleApprovalDecision(app.id, 'APPROVED')}
                          >
                            Approve Clearance
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-rose-700 border-rose-300 hover:bg-rose-50"
                            onClick={() => handleApprovalDecision(app.id, 'REJECTED')}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: TENDER & PROCUREMENT (WITH STRICT PRIVACY ENFORCEMENT) */}
      {activeTab === 'TENDER' && (
        <div className="space-y-6">
          {primaryTender ? (
            <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#17365D] bg-[#17365D]/10 px-2 py-0.5 rounded">
                      {primaryTender.code}
                    </span>
                    <StatusBadge status={primaryTender.status} size="sm" />
                  </div>
                  <h3 className="text-base font-bold text-[#102A43]">{primaryTender.title}</h3>
                  <p className="text-xs text-[#5E6B7A] max-w-3xl">{primaryTender.description}</p>
                </div>
                <Link href={`/portal/tenders/${primaryTender.id}`}>
                  <Button variant="outline" size="sm" icon={<ExternalLink className="w-3.5 h-3.5" />}>
                    Open Tender Desk
                  </Button>
                </Link>
              </div>

              {/* Strict Privacy: IAS & R&B Officer see bidding table and can award */}
              {isAuthorizedOfficer ? (
                <div className="space-y-3 pt-4 border-t border-[#EDF2F7]">
                  <h4 className="text-xs font-bold text-[#102A43] uppercase tracking-wider">
                    Competitive EPC Bid Applications ({primaryTender.applications?.length || 0})
                  </h4>

                  {(!primaryTender.applications || primaryTender.applications.length === 0) ? (
                    <div className="p-6 text-center text-xs text-[#5E6B7A] bg-slate-50 rounded">
                      No bids submitted yet by contractors.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {primaryTender.applications.map(app => {
                        const isWinner = app.status === 'AWARDED' || primaryTender.awardedContractorName === app.contractorName;
                        return (
                          <div
                            key={app.id}
                            className={`p-4 rounded-lg border transition-all ${
                              isWinner ? 'bg-emerald-50/50 border-emerald-300' : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <div className="font-bold text-sm text-[#102A43]">{app.contractorName}</div>
                                <div className="text-xs text-[#5E6B7A]">
                                  Reg: <span className="font-mono text-[#182230]">{app.contractorRegistrationNo}</span> &middot; Proposed Duration: <strong>{app.proposedTimelineMonths} Mos</strong>
                                </div>
                                <div className="text-xs text-emerald-700 font-bold font-mono mt-1">
                                  Commercial Bid: {formatCrores(app.commercialBidInr || app.bidAmountInr || 0)}
                                </div>
                              </div>

                              {!isComplete && primaryTender.status !== 'AWARDED' && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
                                  icon={<Trophy className="w-3.5 h-3.5" />}
                                  isLoading={awardingTenderId === app.id}
                                  onClick={() => handleAwardTender(primaryTender.id, app.id, app.contractorName)}
                                >
                                  Award Contract (EPC)
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : isContractor ? (
                <div className="p-4 rounded bg-blue-50/50 border border-blue-200 text-xs text-[#102A43] space-y-2">
                  <div className="font-bold">Contractor Confidential Submission Portal</div>
                  <p className="text-[#5E6B7A]">
                    Under state procurement regulations, competitor bids are sealed. You may manage your bid via the Tender Desk.
                  </p>
                  <Link href={`/portal/tenders/${primaryTender.id}`}>
                    <Button variant="primary" size="sm" className="bg-[#17365D] text-white">
                      View My Submitted Bid
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="p-4 rounded bg-slate-50 border border-slate-200 text-xs text-[#5E6B7A]">
                  Commercial bids are sealed until official administrative evaluation is concluded.
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-lg border border-[#D8DEE6] text-xs text-[#5E6B7A]">
              No tender published for this project yet. Clearances must be approved first.
            </div>
          )}
        </div>
      )}

      {/* TAB 6: CONSTRUCTION */}
      {activeTab === 'CONSTRUCTION' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-6 shadow-xs">
          <h3 className="text-base font-bold text-[#102A43]">EPC Construction Execution &amp; Site Progress</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <span className="text-[#5E6B7A] block text-[11px] uppercase font-bold">EPC Prime Contractor</span>
              <strong className="text-sm text-[#102A43]">{primaryTender?.awardedContractorName || 'Desai Heavy Civil & Highway Infrastructure Ltd.'}</strong>
              <span className="text-[11px] text-[#2E7D32] block">Mobilized On Site</span>
            </div>
            <div className="p-4 rounded bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <span className="text-[#5E6B7A] block text-[11px] uppercase font-bold">Contract Value</span>
              <strong className="text-sm text-[#102A43] font-mono">{formatCrores(primaryTender?.awardedAmountInr || 2795000000)}</strong>
              <span className="text-[11px] text-[#5E6B7A] block">Milestone Billing Active</span>
            </div>
            <div className="p-4 rounded bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <span className="text-[#5E6B7A] block text-[11px] uppercase font-bold">Defect Liability Period</span>
              <strong className="text-sm text-[#102A43]">36 Months Post Handover</strong>
              <span className="text-[11px] text-[#5E6B7A] block">IRC:SP:84-2019 Warranty</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: INSPECTIONS */}
      {activeTab === 'INSPECTIONS' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] overflow-x-auto shadow-xs">
          <div className="p-4 border-b border-[#D8DEE6] flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102A43]">Field Surveillance &amp; Quality Reports</h3>
            <Link href="/portal/inspections">
              <Button variant="outline" size="sm">File Inspection Report &rarr;</Button>
            </Link>
          </div>
          {inspections.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5E6B7A]">No inspections recorded yet for this project.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] border-b border-[#D8DEE6] text-[#5E6B7A] font-bold uppercase">
                <tr>
                  <th className="py-3 px-4">Inspection ID</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Field Inspector</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {inspections.map(insp => (
                  <tr key={insp.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 px-4 font-mono font-bold text-[#17365D]">{insp.code || insp.id}</td>
                    <td className="py-3 px-4">{insp.inspectionDate}</td>
                    <td className="py-3 px-4 font-semibold">{insp.inspectorName}</td>
                    <td className="py-3 px-4"><StatusBadge status={insp.conditionRating} size="sm" /></td>
                    <td className="py-3 px-4 text-[#5E6B7A] max-w-sm truncate">{insp.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 8: ASSETS */}
      {activeTab === 'ASSETS' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
          <h3 className="text-base font-bold text-[#102A43]">Registered Infrastructure Assets</h3>
          {project.linkedAssets?.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5E6B7A]">No assets linked to this project yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {project.linkedAssets.map(ast => (
                <Link
                  key={ast.id}
                  href={`/portal/assets/${ast.id}`}
                  className="p-4 rounded-lg border border-slate-200 hover:border-[#17365D] bg-[#F8FAFC] block space-y-2 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#17365D]">{ast.code}</span>
                    <StatusBadge status={ast.condition} size="sm" />
                  </div>
                  <h4 className="font-bold text-sm text-[#102A43]">{ast.name}</h4>
                  <div className="text-xs text-[#5E6B7A]">{ast.location?.address}</div>
                  <div className="text-[11px] text-[#17365D] font-bold">View Asset 360 &rarr;</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 9: DOCUMENTS */}
      {activeTab === 'DOCUMENTS' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
          <h3 className="text-base font-bold text-[#102A43]">Technical Drawings &amp; Sanction Documents</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded border border-slate-200 bg-slate-50 space-y-1">
              <FileText className="w-5 h-5 text-blue-600" />
              <div className="font-bold text-[#102A43]">GAD Drawing #WR-BR-2026/89</div>
              <div className="text-[11px] text-[#5E6B7A]">Western Railway Overpass Alignment Plan (PDF)</div>
            </div>
            <div className="p-3 rounded border border-slate-200 bg-slate-50 space-y-1">
              <FileText className="w-5 h-5 text-emerald-600" />
              <div className="font-bold text-[#102A43]">Technical Sanction Order TS-2025/110</div>
              <div className="text-[11px] text-[#5E6B7A]">Finance Department Administrative Approval</div>
            </div>
            <div className="p-3 rounded border border-slate-200 bg-slate-50 space-y-1">
              <FileText className="w-5 h-5 text-purple-600" />
              <div className="font-bold text-[#102A43]">Environmental &amp; Forest NOC</div>
              <div className="text-[11px] text-[#5E6B7A]">State Pollution Control Board Clearance</div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 10: AUDIT TRAIL */}
      {activeTab === 'AUDIT' && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-4 shadow-xs">
          <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
            Immutable Audit Ledger &amp; Decision Provenance
          </h3>
          {project.auditLogs?.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5E6B7A]">No audit entries recorded.</div>
          ) : (
            <div className="space-y-3">
              {project.auditLogs.map(log => (
                <div key={log.id} className="p-3 rounded bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#102A43]">{log.action.replace(/_/g, ' ')}</span>
                    <span className="text-[#5E6B7A] font-mono text-[11px]">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="text-[#5E6B7A]">{log.details}</div>
                  <div className="text-[11px] text-[#17365D]">
                    Actor: <strong>{log.actorName}</strong> ({log.actorRole})
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
