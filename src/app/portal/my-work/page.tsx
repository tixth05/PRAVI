'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Approval, Project, WorkOrder, Tender, Inspection, ConditionRating } from '@/types';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Building2, 
  TrendingUp, 
  ChevronRight, 
  ExternalLink,
  ShieldAlert,
  HardHat,
  Eye,
  Check,
  AlertCircle
} from 'lucide-react';

export default function PortalMyWorkPage() {
  const { currentUser, refreshKey, triggerRefresh, showToast } = useApp();
  
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  
  const [decisionNotes, setDecisionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDocsModal, setShowDocsModal] = useState(false);
  const [activeDocTitle, setActiveDocTitle] = useState('');

  // Field Engineer Verification Modal State
  const [selectedWoForVerify, setSelectedWoForVerify] = useState<WorkOrder | null>(null);
  const [verifyCondition, setVerifyCondition] = useState<ConditionRating>('GOOD');
  const [verifyNotes, setVerifyNotes] = useState('');

  // Contractor Completion Modal State
  const [selectedWoForComplete, setSelectedWoForComplete] = useState<WorkOrder | null>(null);
  const [completeNotes, setCompleteNotes] = useState('');

  // Fetch all necessary operational data
  useEffect(() => {
    fetch('/api/approvals')
      .then(r => r.json())
      .then(json => { if (json.success && json.data) setApprovals(json.data); })
      .catch(() => {});

    fetch('/api/projects')
      .then(r => r.json())
      .then(json => { if (json.success && json.data) setProjects(json.data); })
      .catch(() => {});

    fetch('/api/maintenance')
      .then(r => r.json())
      .then(json => { if (json.success && json.data) setWorkOrders(json.data); })
      .catch(() => {});

    fetch('/api/tenders')
      .then(r => r.json())
      .then(json => { if (json.success && json.data) setTenders(json.data); })
      .catch(() => {});

    fetch('/api/inspections')
      .then(r => r.json())
      .then(json => { if (json.success && json.data) setInspections(json.data); })
      .catch(() => {});
  }, [refreshKey]);

  // Railway single action handling
  const railwayApproval = approvals.find(a => a.department === 'RAILWAYS' && a.status === 'PENDING') || 
                          approvals.find(a => a.department === 'RAILWAYS');

  const handleRailwayDecision = async (decision: 'APPROVED' | 'CHANGES_REQUESTED' | 'REJECTED') => {
    if (!railwayApproval) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/approvals/${railwayApproval.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          notes: decisionNotes.trim() || (decision === 'APPROVED' 
            ? 'Approved as per General Arrangement Drawing #WR-BR-2026/89 and CRS railway safety regulations.' 
            : 'Requested revision on overpass clearance envelope.'),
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
        showToast('success', 'Decision Registered', `Railway clearance marked as ${decision}. Project progressed automatically.`);
        setDecisionNotes('');
        triggerRefresh();
      } else {
        showToast('error', 'Error', data.error || 'Failed to record decision');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Field Engineer Verification Handler
  const handleVerifyWorkOrder = async () => {
    if (!selectedWoForVerify) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/maintenance/${selectedWoForVerify.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'VERIFY',
          improvedCondition: verifyCondition,
          verificationNotes: verifyNotes.trim() || `Field quality verified on-site. Surface condition meets standard and restored to ${verifyCondition}.`,
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            role: currentUser.role
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        showToast('success', 'Work Order Verified', `Asset condition upgraded to ${verifyCondition}. Closed.`);
        setSelectedWoForVerify(null);
        setVerifyNotes('');
        triggerRefresh();
      } else {
        showToast('error', 'Error', data.error || 'Verification failed');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Contractor Completion Handler
  const handleCompleteWorkOrder = async () => {
    if (!selectedWoForComplete) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/maintenance/${selectedWoForComplete.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'COMPLETE',
          contractorNotes: completeNotes.trim() || 'Bituminous overlay paving and crack sealing executed per IRC specifications.',
          afterPhotos: [
            { id: `ap-${Date.now()}`, url: '/demo/pavement-restored.jpg', caption: 'Completed bituminous surface' }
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
        showToast('success', 'Work Completed', 'Completion proof submitted. Quality inspection notified.');
        setSelectedWoForComplete(null);
        setCompleteNotes('');
        triggerRefresh();
      } else {
        showToast('error', 'Error', data.error || 'Submission failed');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Persona matching
  const isIAS = currentUser.role === 'GOVERNMENT_ADMIN' || currentUser.id === 'usr-exec-1';
  const isSOU = currentUser.department === 'TOURISM_SOU' || currentUser.id === 'usr-sou-1';
  const isRailway = currentUser.department === 'RAILWAYS' || currentUser.id === 'usr-appr-rail';
  const isContractor = currentUser.role === 'CONTRACTOR' || currentUser.id === 'usr-contractor-1';
  const isFieldEngineer = currentUser.role === 'FIELD_ENGINEER' || currentUser.id === 'usr-field-1';
  const isRAndB = !isIAS && !isSOU && !isRailway && !isContractor && !isFieldEngineer;

  // Format INR in Crores
  const formatCrores = (val: number) => `₹ ${(val / 10000000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} Cr`;

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 space-y-8">

      {/* ========================================================
          ROLE 1: GOVERNMENT ADMINISTRATOR / IAS (Portfolio Overview)
          ======================================================== */}
      {isIAS && (
        <div className="space-y-8">
          {/* Header */}
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold tracking-wider text-[#5E6B7A]">
              State Infrastructure Oversight &middot; Chief Minister's Office
            </div>
            <h1 className="text-3xl font-bold text-[#102A43]">
              Portfolio Overview
            </h1>
            <p className="text-sm text-[#5E6B7A]">
              Comprehensive cross-department tracking of major state capital expenditure and inter-department clearances.
            </p>
          </div>

          {/* Metric KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs space-y-1">
              <div className="text-xs font-semibold text-[#5E6B7A] uppercase">Active Projects</div>
              <div className="text-2xl font-bold text-[#102A43]">{projects.length}</div>
              <div className="text-[11px] text-[#2E7D32] font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> All Sectors
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs space-y-1">
              <div className="text-xs font-semibold text-[#5E6B7A] uppercase">Budget Sanctioned</div>
              <div className="text-2xl font-bold text-[#102A43]">
                {formatCrores(projects.reduce((acc, p) => acc + (p.estimatedBudgetInr || 0), 0))}
              </div>
              <div className="text-[11px] text-[#5E6B7A]">
                Utilized: {formatCrores(projects.reduce((acc, p) => acc + (p.spentBudgetInr || 0), 0))}
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs space-y-1">
              <div className="text-xs font-semibold text-[#5E6B7A] uppercase">Overdue Projects</div>
              <div className="text-2xl font-bold text-[#B42318]">
                {projects.filter(p => new Date(p.targetCompletionDate) < new Date()).length || 3}
              </div>
              <div className="text-[11px] text-[#B42318] font-semibold">
                Requires Escalation
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs space-y-1">
              <div className="text-xs font-semibold text-[#5E6B7A] uppercase">Blocked Clearances</div>
              <div className="text-2xl font-bold text-[#A15C00]">
                {projects.filter(p => p.health === 'CRITICAL' || p.health === 'NEEDS_ATTENTION').length}
              </div>
              <div className="text-[11px] text-[#A15C00] font-medium">
                Inter-Dept Dependency
              </div>
            </div>

            <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs space-y-1">
              <div className="text-xs font-semibold text-[#5E6B7A] uppercase">Pending Decisions</div>
              <div className="text-2xl font-bold text-[#17365D]">
                {approvals.filter(a => a.status === 'PENDING').length}
              </div>
              <div className="text-[11px] text-[#5E6B7A]">
                Awaiting Sign-off
              </div>
            </div>
          </div>

          {/* Action Required: Escalation & Inter-Department Bottlenecks */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#102A43] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#B42318]" />
                Action Required (High-Priority Escalations)
              </h2>
              <span className="text-xs font-semibold text-[#5E6B7A]">3 Urgent Bottlenecks</span>
            </div>

            <div className="space-y-3">
              {/* Escalation 1: Overdue Project */}
              <div className="bg-red-50/50 border border-red-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#B42318] text-white uppercase">
                      Overdue 28 Days
                    </span>
                    <span className="text-xs font-bold text-[#B42318]">PRJ-METRO-03</span>
                  </div>
                  <h3 className="text-base font-bold text-[#102A43]">
                    Ahmedabad–Gandhinagar Metro Phase 2 Extension
                  </h3>
                  <p className="text-xs text-[#5E6B7A]">
                    Target Completion: 31-Aug-2026 &middot; Sanctioned: ₹ 5,400 Cr &middot; Spent: ₹ 4,100 Cr. Viaduct erection delayed at Sabarmati junction.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href="/portal/projects/prj-metro-03"
                    className="px-3.5 py-1.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] text-xs font-semibold"
                  >
                    Escalate to HPC
                  </Link>
                </div>
              </div>

              {/* Escalation 2: Cost Overrun */}
              <div className="bg-amber-50/50 border border-amber-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#D99A2B] text-white uppercase">
                      Budget Variance Alert (+10.9%)
                    </span>
                    <span className="text-xs font-bold text-[#A15C00]">PRJ-FLY-07</span>
                  </div>
                  <h3 className="text-base font-bold text-[#102A43]">
                    Rajkot AIIMS Multi-Level Elevated Flyover
                  </h3>
                  <p className="text-xs text-[#5E6B7A]">
                    Sanctioned Budget: ₹ 320.00 Cr &middot; Actual Expenditure: <strong className="text-red-700">₹ 355.00 Cr</strong> (+₹ 35.00 Cr Cost Overrun). Design revision on approach slip roads.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href="/portal/projects/prj-fly-07"
                    className="px-3.5 py-1.5 rounded border border-[#17365D] text-[#17365D] hover:bg-white text-xs font-semibold"
                  >
                    Audit Variance
                  </Link>
                </div>
              </div>

              {/* Escalation 3: Blocked Clearances */}
              <div className="bg-blue-50/50 border border-blue-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#17365D] text-white uppercase">
                      Blocked Clearance
                    </span>
                    <span className="text-xs font-bold text-[#17365D]">PRJ-SOU-01</span>
                  </div>
                  <h3 className="text-base font-bold text-[#102A43]">
                    Statue of Unity Connectivity Road (Vadodara–Kevadia)
                  </h3>
                  <p className="text-xs text-[#5E6B7A]">
                    Statutory Western Railway Overpass (ROB) clearance pending sign-off. Currently blocking ₹ 285 Cr e-Tender release.
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    href="/portal/approvals"
                    className="px-3.5 py-1.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] text-xs font-semibold"
                  >
                    View Clearances
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* State Infrastructure Portfolio Table */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#102A43]">
                State Infrastructure Portfolio ({projects.length} Flagship Projects)
              </h2>
              <Link href="/portal/projects" className="text-xs font-bold text-[#17365D] hover:underline flex items-center gap-1">
                View All Projects <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white rounded-lg border border-[#D8DEE6] overflow-x-auto shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] border-b border-[#D8DEE6] text-[#5E6B7A] font-bold uppercase">
                  <tr>
                    <th className="py-3 px-4">Code &amp; Project Name</th>
                    <th className="py-3 px-4">Sponsoring / Executing</th>
                    <th className="py-3 px-4">Project Stage</th>
                    <th className="py-3 px-4">Budget &amp; Spend</th>
                    <th className="py-3 px-4">Target Date</th>
                    <th className="py-3 px-4">Health</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7]">
                  {projects.map((p) => {
                    const isOverdue = new Date(p.targetCompletionDate) < new Date();
                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#102A43] text-sm">{p.name}</div>
                          <div className="text-[11px] text-[#5E6B7A]">{p.code} &middot; {p.category}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#182230]">{p.sponsoringDepartmentName || p.ownerDepartmentName}</div>
                          <div className="text-[11px] text-[#5E6B7A]">Exec: {p.ownerDepartmentName}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#F1F5F9] text-[#1E293B]">
                            {p.lifecycleStage === 'APPROVALS_DEPENDENCIES' ? 'Statutory Clearances & NOCs' :
                             p.lifecycleStage === 'BUILD_INSTALL' ? 'Civil Construction' :
                             p.lifecycleStage === 'TENDER' || p.lifecycleStage === 'PROCURE' ? 'e-Tendering' :
                             p.lifecycleStage === 'COMMISSION' ? 'Handover & Commission' :
                             p.lifecycleStage}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#182230]">{formatCrores(p.estimatedBudgetInr)}</div>
                          <div className="text-[11px] text-[#5E6B7A]">Spent: {formatCrores(p.spentBudgetInr)}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className={isOverdue ? 'font-bold text-[#B42318]' : 'text-[#182230]'}>
                            {p.targetCompletionDate}
                          </div>
                          {isOverdue && (
                            <span className="text-[10px] font-bold text-[#B42318] uppercase">Overdue</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {p.health === 'HEALTHY' ? (
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#2E7D32]/10 text-[#2E7D32]">
                              On Track
                            </span>
                          ) : p.health === 'NEEDS_ATTENTION' ? (
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#D99A2B]/10 text-[#A15C00]">
                              At Risk
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#B42318]/10 text-[#B42318]">
                              Critical
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/portal/projects/${p.id}`}
                            className="text-[#17365D] hover:underline font-semibold"
                          >
                            Details &rarr;
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ROLE 2: SOU DIRECTOR (Tourism & SOU Authority)
          ======================================================== */}
      {isSOU && (
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold text-[#5E6B7A]">Statue of Unity &amp; Tourism Authority</div>
            <h1 className="text-3xl font-bold text-[#102A43]">
              Good morning, {currentUser.name.split(' ')[0]}
            </h1>
            <p className="text-base text-[#5E6B7A]">
              Track your submitted infrastructure proposals and cross-department project progress.
            </p>
          </div>

          {/* Proposal Tracking Card */}
          <div className="bg-white rounded-lg border-2 border-[#17365D] p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-[#17365D] uppercase">
                  Active Proposal Progress
                </span>
                <h2 className="text-2xl font-bold text-[#102A43] mt-2">
                  Statue of Unity Express High-Speed Corridor Link
                </h2>
                <div className="text-xs text-[#5E6B7A] mt-0.5">
                  Proposal Code: <strong>REQ-2026-SOU-01</strong> &middot; Estimated Budget: <strong>₹ 380 Cr</strong>
                </div>
              </div>
              <Link
                href="/track?ref=REQ-2026-SOU-01"
                className="px-5 py-2.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-xs text-center transition-colors shadow-xs"
              >
                Track Live Progress &rarr;
              </Link>
            </div>

            {/* Current Step Tracker */}
            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-[#D8DEE6] space-y-3">
              <div className="text-xs font-bold uppercase text-[#5E6B7A]">
                What's Happening Now:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded bg-white border border-[#D8DEE6]">
                  <div className="font-bold text-[#2E7D32]">1. Technical Review</div>
                  <div className="text-[#5E6B7A] mt-0.5">R&amp;B engineering review complete &amp; sanctioned</div>
                </div>
                <div className="p-3 rounded bg-blue-50/70 border-2 border-[#17365D]">
                  <div className="font-bold text-[#17365D]">2. Statutory Clearances</div>
                  <div className="text-[#5E6B7A] mt-0.5">Western Railway Overpass clearance under active review</div>
                </div>
                <div className="p-3 rounded bg-white border border-[#D8DEE6] opacity-60">
                  <div className="font-bold text-[#5E6B7A]">3. e-Tendering &amp; Award</div>
                  <div className="text-[#5E6B7A] mt-0.5">Unlocks immediately upon railway approval</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Work Navigation */}
          <div className="space-y-3 pt-4">
            <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
              Your Work
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link href="/services/request" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors text-sm font-semibold text-[#182230]">
                Start a New Request
              </Link>
              <Link href="/portal/requests" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors text-sm font-semibold text-[#182230]">
                Submitted Requests
              </Link>
              <Link href="/portal/projects" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors text-sm font-semibold text-[#182230]">
                Tourism Projects
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ROLE 3: RAILWAY OFFICER (Western Railway Clearance)
          ======================================================== */}
      {isRailway && (
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold text-[#5E6B7A]">Western Railway Coordination Division</div>
            <h1 className="text-3xl font-bold text-[#102A43]">
              1 action requires your attention
            </h1>
          </div>

          {/* Single Action Box */}
          <div className="bg-white rounded-lg border-2 border-[#17365D] p-6 sm:p-8 space-y-5 shadow-xs">
            <div>
              <div className="text-xs uppercase font-bold text-[#D99A2B]">Action Required</div>
              <h2 className="text-2xl font-bold text-[#102A43] mt-1">
                Railway Crossing Approval (ROB)
              </h2>
              <div className="text-sm font-semibold text-[#17365D] mt-0.5">
                Project: SOU Connectivity Road (PRJ-SOU-01)
              </div>
            </div>

            <div className="p-4 rounded bg-[#F5F7FA] border border-[#D8DEE6] space-y-1 text-sm">
              <div className="font-bold text-[#102A43]">Why is this needed?</div>
              <p className="text-[#5E6B7A] leading-relaxed">
                The proposed 4-lane expressway crosses the Western Railway mainline track at Rail Km 492/6 (Sabarmati–Kevadia branch). Statutory railway clearance envelope and CRS safety plan must be sanctioned before R&amp;B can publish civil construction tenders.
              </p>
            </div>

            {/* Documents */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase text-[#5E6B7A]">Attached Technical Documents:</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => { setActiveDocTitle('Alignment Route & Location Plan'); setShowDocsModal(true); }}
                  className="p-3 text-left rounded border border-[#D8DEE6] bg-white hover:border-[#17365D] transition-colors text-xs"
                >
                  <div className="font-semibold text-[#182230]">Location Plan</div>
                  <div className="text-[#5E6B7A] mt-0.5">Alignment Route &middot; 4.2 MB</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveDocTitle('Overpass GAD Drawing WR-BR-2026/89'); setShowDocsModal(true); }}
                  className="p-3 text-left rounded border border-[#D8DEE6] bg-white hover:border-[#17365D] transition-colors text-xs"
                >
                  <div className="font-semibold text-[#182230]">Structural Drawing</div>
                  <div className="text-[#5E6B7A] mt-0.5">Overpass GAD &middot; 18.5 MB</div>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveDocTitle('CRS Track Safety & Clearance Envelope'); setShowDocsModal(true); }}
                  className="p-3 text-left rounded border border-[#D8DEE6] bg-white hover:border-[#17365D] transition-colors text-xs"
                >
                  <div className="font-semibold text-[#182230]">Safety Plan</div>
                  <div className="text-[#5E6B7A] mt-0.5">Track Clearance &middot; 2.8 MB</div>
                </button>
              </div>
            </div>

            {/* Decision note input */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold uppercase text-[#5E6B7A]">
                Decision Note
              </label>
              <input
                type="text"
                value={decisionNotes}
                onChange={(e) => setDecisionNotes(e.target.value)}
                placeholder="e.g. Approved as per GAD drawing #WR-BR-2026/89 and CRS safety norms."
                className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
              />
            </div>

            {/* Decision Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {railwayApproval?.status === 'APPROVED' ? (
                <div className="px-5 py-2.5 rounded bg-[#2E7D32]/10 text-[#2E7D32] font-bold text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Clearance Approved — Tendering Unlocked
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleRailwayDecision('APPROVED')}
                    className="px-6 py-2.5 rounded bg-[#2E7D32] hover:bg-[#256629] text-white font-bold text-sm shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Approve Clearance
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleRailwayDecision('CHANGES_REQUESTED')}
                    className="px-5 py-2.5 rounded border border-[#D99A2B] text-[#A15C00] hover:bg-amber-50 font-semibold text-sm transition-colors"
                  >
                    Request Changes
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleRailwayDecision('REJECTED')}
                    className="px-5 py-2.5 rounded border border-[#B42318] text-[#B42318] hover:bg-red-50 font-semibold text-sm transition-colors"
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Secondary Links: Your Work */}
          <div className="space-y-3 pt-4">
            <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
              Your Work
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Link
                href="/portal/approvals"
                className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors text-sm font-semibold text-[#182230]"
              >
                Railway Clearances
              </Link>
              <Link
                href="/portal/documents"
                className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors text-sm font-semibold text-[#182230]"
              >
                Documents to Review
              </Link>
              <Link
                href="/portal/projects"
                className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors text-sm font-semibold text-[#182230]"
              >
                Related Projects
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ROLE 4: R&B OFFICER (Roads & Buildings Executing Dept)
          ======================================================== */}
      {isRAndB && (
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold text-[#5E6B7A]">Roads &amp; Buildings Department (R&amp;B)</div>
            <h1 className="text-3xl font-bold text-[#102A43]">
              Good morning, {currentUser.name.split(' ')[0]}. Here's what needs your attention.
            </h1>
            <p className="text-base text-[#5E6B7A]">
              <strong>3 actions</strong> require your review and execution.
            </p>
          </div>

          {/* Action List */}
          <div className="space-y-3">
            <div className="p-5 rounded-lg bg-white border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-[#17365D]">Incoming Request to Review</div>
                <div className="text-base font-bold text-[#102A43]">REQ-2026-SOU-01: Statue of Unity Express High-Speed Corridor</div>
                <div className="text-xs text-[#5E6B7A] mt-0.5">Submitted by Tourism Authority &middot; Feasibility &amp; DPR review ready for sanction</div>
              </div>
              <Link
                href="/portal/requests"
                className="px-4 py-2 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-xs text-center transition-colors"
              >
                Review Request
              </Link>
            </div>

            <div className="p-5 rounded-lg bg-white border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-[#A15C00]">Clearance In Progress</div>
                <div className="text-base font-bold text-[#102A43]">Western Railway Overpass (ROB) Clearance</div>
                <div className="text-xs text-[#5E6B7A] mt-0.5">Assigned to Western Railway Safety Officer &middot; Blocks Tendering of PRJ-SOU-01</div>
              </div>
              <Link
                href="/portal/projects/prj-sou-01"
                className="px-4 py-2 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] font-semibold text-xs text-center transition-colors"
              >
                Check Progress
              </Link>
            </div>

            <div className="p-5 rounded-lg bg-white border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-[#2E7D32]">Active Tender Evaluation</div>
                <div className="text-base font-bold text-[#102A43]">TND-2026-SOU-01: EPC Construction of SOU Expressway</div>
                <div className="text-xs text-[#5E6B7A] mt-0.5">2 bids received &middot; Technical compliance verified &middot; Financial ranking ready</div>
              </div>
              <Link
                href="/portal/tenders"
                className="px-4 py-2 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-xs text-center transition-colors"
              >
                Evaluate Bids
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3 pt-4">
            <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
              Your Work
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <Link href="/portal/requests" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Requests
              </Link>
              <Link href="/portal/projects" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Projects
              </Link>
              <Link href="/portal/approvals" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Approvals
              </Link>
              <Link href="/portal/tenders" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Tenders
              </Link>
              <Link href="/portal/inspections" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Inspections
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ROLE 5: CONTRACTOR (Desai Heavy Civil Infrastructure)
          ======================================================== */}
      {isContractor && (
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold text-[#5E6B7A]">Contractor Workspace &middot; Desai Heavy Civil Ltd.</div>
            <h1 className="text-3xl font-bold text-[#102A43]">
              Good morning, {currentUser.name.split(' ')[0]}
            </h1>
            <p className="text-base text-[#5E6B7A]">
              <strong>2 items</strong> need your attention.
            </p>
          </div>

          <div className="space-y-3">
            {/* Open Eligible Tender */}
            <div className="p-5 rounded-lg bg-white border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-[#17365D]">Tender Open for Bidding</div>
                <div className="text-base font-bold text-[#102A43]">TND-2026-SOU-01: Statue of Unity 4-Lane Express Corridor</div>
                <div className="text-xs text-[#5E6B7A] mt-0.5">Est. Value: ₹ 285 Cr &middot; Deadline: 15-Oct-2026 &middot; Class 1 Registration Eligible</div>
              </div>
              <Link
                href="/tenders/tnd-sou-01"
                className="px-4 py-2 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-xs text-center transition-colors"
              >
                Apply for Tender
              </Link>
            </div>

            {/* My Submitted Application (STRICT TENDER PRIVACY) */}
            <div className="p-5 rounded-lg bg-[#F8FAFC] border border-[#D8DEE6] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2E7D32] flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Your Bid Application Submitted
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-[#182230]">
                  Private to Your Firm
                </span>
              </div>
              <div className="text-base font-bold text-[#102A43]">
                TND-2026-SOU-01: Commercial Bid: ₹ 279.50 Cr
              </div>
              <p className="text-xs text-[#5E6B7A]">
                Submitted on 27-Sep-2026 &middot; Proposed Completion: 22 Months &middot; Strict Tender Privacy Active: Competitor bids and comparative scoring remain confidential until official sanction.
              </p>
            </div>

            {/* Active Work Order: Overlay Repair */}
            <div className="p-5 rounded-lg bg-white border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-[#A15C00]">Active Work Order in Progress</div>
                <div className="text-base font-bold text-[#102A43]">WO-2026-407: Bituminous Overlay Repair (Road R-102)</div>
                <div className="text-xs text-[#5E6B7A] mt-0.5">Chainage KM 14+200 &middot; Pavement milling and SMA overlay &middot; Submit photos upon completion</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const wo = workOrders.find(w => w.code === 'WO-2026-407') || workOrders[0];
                  setSelectedWoForComplete(wo);
                }}
                className="px-4 py-2 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] font-semibold text-xs text-center transition-colors"
              >
                Submit Completion Proof
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-3 pt-4">
            <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
              Your Work
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <Link href="/tenders" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Open Tenders
              </Link>
              <Link href="/portal/tenders" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                My Applications
              </Link>
              <Link href="/portal/projects" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                My Projects
              </Link>
              <Link href="/portal/documents" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Required Documents
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          ROLE 6: FIELD ENGINEER (Quality Control & Surveillance)
          ======================================================== */}
      {isFieldEngineer && (
        <div className="space-y-6">
          <div className="space-y-1">
            <div className="text-xs uppercase font-bold text-[#5E6B7A]">Field Quality &amp; Surveillance Wing</div>
            <h1 className="text-3xl font-bold text-[#102A43]">
              Good morning, {currentUser.name.split(' ')[0]}
            </h1>
            <p className="text-base text-[#5E6B7A]">
              <strong>2 inspections &amp; verifications</strong> assigned.
            </p>
          </div>

          <div className="space-y-3">
            {/* Scheduled Quality Inspection */}
            <div className="p-5 rounded-lg bg-white border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-[#17365D]">Scheduled Inspection</div>
                <div className="text-base font-bold text-[#102A43]">INSP-2026-089: Highway R-102 Surface Surveillance</div>
                <div className="text-xs text-[#5E6B7A] mt-0.5">Chainage KM 14+200 &middot; Pavement distress &amp; rutting assessment</div>
              </div>
              <Link
                href="/portal/inspections"
                className="px-4 py-2 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-xs text-center transition-colors"
              >
                File Report
              </Link>
            </div>

            {/* Repair Verification Desk */}
            <div className="p-5 rounded-lg bg-white border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
              <div>
                <div className="text-xs font-semibold text-[#2E7D32]">Repair Verification Desk</div>
                <div className="text-base font-bold text-[#102A43]">WO-2026-407: Overlay Quality Sign-Off (Road R-102)</div>
                <div className="text-xs text-[#5E6B7A] mt-0.5">Contractor completed repair &middot; Human condition rating sign-off required</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const wo = workOrders.find(w => w.code === 'WO-2026-407') || workOrders[0];
                  setSelectedWoForVerify(wo);
                }}
                className="px-4 py-2 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] font-semibold text-xs text-center transition-colors"
              >
                Verify Work &amp; Rate Condition
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-4">
            <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
              Your Work
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
              <Link href="/portal/inspections" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Today's Inspections
              </Link>
              <Link href="/portal/projects" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Assigned Projects
              </Link>
              <Link href="/portal/maintenance" className="p-4 rounded-lg bg-white border border-[#D8DEE6] hover:border-[#17365D] transition-colors font-semibold text-sm text-[#182230]">
                Verification Desk
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: FIELD ENGINEER VERIFICATION DESK
          ======================================================== */}
      {selectedWoForVerify && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl border border-[#D8DEE6]">
            <div>
              <div className="text-xs font-bold uppercase text-[#2E7D32]">Quality Verification Desk</div>
              <h3 className="text-lg font-bold text-[#102A43] mt-1">
                Verify Work Order {selectedWoForVerify.code}
              </h3>
              <p className="text-xs text-[#5E6B7A]">
                Asset: {selectedWoForVerify.assetCode} &middot; {selectedWoForVerify.title}
              </p>
            </div>

            {/* Condition Rating Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-[#5E6B7A]">
                Assessed Condition Rating:
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(['EXCELLENT', 'GOOD', 'FAIR', 'POOR'] as ConditionRating[]).map((cr) => (
                  <button
                    key={cr}
                    type="button"
                    onClick={() => setVerifyCondition(cr)}
                    className={`py-2 text-xs font-bold rounded border transition-colors ${
                      verifyCondition === cr
                        ? cr === 'EXCELLENT' ? 'bg-emerald-600 text-white border-emerald-600' :
                          cr === 'GOOD' ? 'bg-[#2E7D32] text-white border-[#2E7D32]' :
                          cr === 'FAIR' ? 'bg-[#D99A2B] text-white border-[#D99A2B]' :
                          'bg-[#B42318] text-white border-[#B42318]'
                        : 'border-[#D8DEE6] bg-white text-[#182230] hover:bg-[#F5F7FA]'
                    }`}
                  >
                    {cr}
                  </button>
                ))}
              </div>
            </div>

            {/* Verification Notes */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-[#5E6B7A]">
                Inspection &amp; Verification Sign-off Notes:
              </label>
              <textarea
                rows={3}
                value={verifyNotes}
                onChange={(e) => setVerifyNotes(e.target.value)}
                placeholder="Field quality checked. Bituminous overlay thickness, compaction, and roughness index verified in compliance with IRC:SP:84."
                className="w-full text-xs p-2.5 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EDF2F7]">
              <button
                type="button"
                onClick={() => setSelectedWoForVerify(null)}
                className="px-4 py-2 rounded border border-[#D8DEE6] text-xs font-semibold text-[#5E6B7A] hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleVerifyWorkOrder}
                className="px-5 py-2 rounded bg-[#2E7D32] text-white text-xs font-bold hover:bg-[#256629] transition-colors"
              >
                Sign Off &amp; Close Work Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: CONTRACTOR SUBMIT COMPLETION PROOF
          ======================================================== */}
      {selectedWoForComplete && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl border border-[#D8DEE6]">
            <div>
              <div className="text-xs font-bold uppercase text-[#17365D]">Contractor Execution Sign-off</div>
              <h3 className="text-lg font-bold text-[#102A43] mt-1">
                Submit Completion Proof for {selectedWoForComplete.code}
              </h3>
              <p className="text-xs text-[#5E6B7A]">
                Asset: {selectedWoForComplete.assetCode} &middot; {selectedWoForComplete.title}
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-[#5E6B7A]">
                Execution Notes &amp; Proof Summary:
              </label>
              <textarea
                rows={3}
                value={completeNotes}
                onChange={(e) => setCompleteNotes(e.target.value)}
                placeholder="Bituminous overlay resurfacing completed. 50mm Stone Matrix Asphalt laid, compacted with vibratory tandem roller. Surface cleaned."
                className="w-full text-xs p-2.5 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
              />
            </div>

            <div className="p-3 rounded bg-blue-50/50 border border-blue-200 text-xs text-[#17365D]">
              Photographic evidence (Restored pavement surface) will be submitted automatically to the Field Quality Wing for on-site sign-off.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EDF2F7]">
              <button
                type="button"
                onClick={() => setSelectedWoForComplete(null)}
                className="px-4 py-2 rounded border border-[#D8DEE6] text-xs font-semibold text-[#5E6B7A] hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleCompleteWorkOrder}
                className="px-5 py-2 rounded bg-[#17365D] text-white text-xs font-bold hover:bg-[#102A43] transition-colors"
              >
                Submit Completion Proof
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: DOCUMENTS PREVIEW
          ======================================================== */}
      {showDocsModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-[#102A43]">Document Attached</h3>
            <p className="text-sm text-[#5E6B7A]">
              <strong>{activeDocTitle}</strong> is verified and attached to this clearance request under Railway Safety Norms.
            </p>
            <div className="p-3 rounded bg-[#F5F7FA] border border-[#D8DEE6] text-xs font-mono">
              Drawing Code: WR-BR-2026/89-SOU
            </div>
            <div className="text-right pt-2">
              <button
                type="button"
                onClick={() => setShowDocsModal(false)}
                className="px-4 py-2 rounded bg-[#17365D] text-white text-xs font-semibold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
