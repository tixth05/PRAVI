'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Approval } from '@/types';

export default function PortalApprovalsPage() {
  const { currentUser, refreshKey, triggerRefresh, showToast } = useApp();
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [decisionNotes, setDecisionNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeApprovalId, setActiveApprovalId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/approvals')
      .then(r => r.json())
      .then(json => {
        if (json.success && json.data) setApprovals(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const handleDecision = async (approvalId: string, decision: 'APPROVED' | 'CHANGES_REQUESTED' | 'REJECTED') => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/approvals/${approvalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision,
          notes: decisionNotes.trim() || (decision === 'APPROVED' ? 'Approved as per structural drawing and CRS safety guidelines.' : 'Requested revision on clearance alignment.'),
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
        showToast('success', 'Decision Registered', `Statutory clearance marked as ${decision}. Automatic progression checked.`);
        setDecisionNotes('');
        setActiveApprovalId(null);
        triggerRefresh();
      } else {
        showToast('error', 'Error', data.error || 'Failed to submit decision');
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const railwayApproval = approvals.find(a => a.department === 'RAILWAYS');
  const otherApprovals = approvals.filter(a => a.id !== railwayApproval?.id);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center text-[#5E6B7A]">
        <div className="w-8 h-8 border-3 border-[#17365D] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-sm">Loading clearance requests...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-6 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="text-xs text-[#5E6B7A]">
          <Link href="/portal/my-work" className="hover:underline text-[#17365D]">Operations Portal</Link> &middot; <span>Statutory Clearances</span>
        </div>
        <h1 className="text-3xl font-bold text-[#102A43]">
          Statutory Clearances Desk
        </h1>
        <p className="text-base text-[#5E6B7A]">
          Mandatory departmental clearances required before project tendering and construction.
        </p>
      </div>

      {/* ========================================================
          PRIMARY ACTION: RAILWAY CROSSING APPROVAL
          ======================================================== */}
      {railwayApproval && (
        <section className="bg-white rounded-lg border-2 border-[#17365D] p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#D8DEE6]">
            <div>
              <div className="text-xs font-bold uppercase text-[#D99A2B]">
                {railwayApproval.status === 'PENDING' ? 'YOU HAVE 1 ACTION' : 'CLEARANCE DECIDED'}
              </div>
              <h2 className="text-2xl font-bold text-[#102A43] mt-0.5">
                Railway Crossing Approval
              </h2>
            </div>
            <div>
              <span className={`text-xs font-bold px-3 py-1 rounded ${
                railwayApproval.status === 'APPROVED' ? 'bg-[#2E7D32]/10 text-[#2E7D32]' : 'bg-[#D99A2B]/10 text-[#A15C00]'
              }`}>
                {railwayApproval.status === 'APPROVED' ? '✓ Approved' : '● Action Required'}
              </span>
            </div>
          </div>

          <div>
            <div className="text-xs text-[#5E6B7A] uppercase font-semibold">Project</div>
            <div className="text-base font-bold text-[#17365D]">
              {railwayApproval.projectName || 'SOU Connectivity Road'}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#F5F7FA] border border-[#D8DEE6] space-y-1 text-sm">
            <div className="font-bold text-[#102A43]">Why is this needed?</div>
            <p className="text-[#5E6B7A] leading-relaxed">
              The proposed road crosses railway infrastructure. Railway clearance is required before tendering can begin.
            </p>
          </div>

          {/* Documents */}
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase text-[#5E6B7A]">Attached Documents:</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded border border-[#D8DEE6] bg-white text-xs">
                <div className="font-semibold text-[#182230]">Location Plan</div>
                <div className="text-[#5E6B7A] mt-0.5">Alignment Route &middot; 4.2 MB</div>
              </div>
              <div className="p-3 rounded border border-[#D8DEE6] bg-white text-xs">
                <div className="font-semibold text-[#182230]">Structural Drawing</div>
                <div className="text-[#5E6B7A] mt-0.5">Overpass GAD &middot; 18.5 MB</div>
              </div>
              <div className="p-3 rounded border border-[#D8DEE6] bg-white text-xs">
                <div className="font-semibold text-[#182230]">Safety Plan</div>
                <div className="text-[#5E6B7A] mt-0.5">Track Clearance &middot; 2.8 MB</div>
              </div>
            </div>
          </div>

          {/* Decision Section */}
          {railwayApproval.status === 'PENDING' ? (
            <div className="space-y-4 pt-3 border-t border-[#D8DEE6]">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5E6B7A] mb-1">
                  Decision Note
                </label>
                <input
                  type="text"
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="e.g. Approved as per GAD drawing #WR-BR-2026/89 and CRS safety guidelines."
                  className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleDecision(railwayApproval.id, 'APPROVED')}
                  className="px-6 py-2.5 rounded bg-[#2E7D32] hover:bg-[#256629] text-white font-bold text-sm shadow-xs transition-colors"
                >
                  {isSubmitting ? 'Submitting...' : 'Approve'}
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleDecision(railwayApproval.id, 'CHANGES_REQUESTED')}
                  className="px-5 py-2.5 rounded border border-[#D99A2B] text-[#A15C00] hover:bg-amber-50 font-semibold text-sm transition-colors"
                >
                  Request Changes
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleDecision(railwayApproval.id, 'REJECTED')}
                  className="px-5 py-2.5 rounded border border-[#B42318] text-[#B42318] hover:bg-red-50 font-semibold text-sm transition-colors"
                >
                  Reject
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded bg-[#2E7D32]/10 border border-[#2E7D32]/20 text-xs text-[#2E7D32] font-semibold">
              ✓ Railway clearance approved on {new Date(railwayApproval.decisionDate || railwayApproval.requestedDate).toLocaleDateString()}. Blocker cleared. Next stage is ready.
            </div>
          )}
        </section>
      )}

      {/* OTHER CLEARANCES */}
      {otherApprovals.length > 0 && (
        <section className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-4 shadow-xs">
          <h2 className="text-xl font-bold text-[#102A43] border-b border-[#D8DEE6] pb-3">
            Other Statutory Clearances
          </h2>

          <div className="space-y-3">
            {otherApprovals.map((appr) => (
              <div key={appr.id} className="p-4 rounded-lg bg-[#F5F7FA] border border-[#D8DEE6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm">
                <div>
                  <div className="font-bold text-[#102A43]">{appr.title}</div>
                  <div className="text-xs text-[#5E6B7A] mt-0.5">{appr.departmentName} &middot; Project: {appr.projectName}</div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded ${
                    appr.status === 'APPROVED' ? 'bg-[#2E7D32]/10 text-[#2E7D32]' : 'bg-[#D99A2B]/10 text-[#A15C00]'
                  }`}>
                    {appr.status === 'APPROVED' ? '✓ Approved' : '● Pending'}
                  </span>
                  {appr.status === 'PENDING' && (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleDecision(appr.id, 'APPROVED')}
                      className="px-3 py-1 rounded bg-[#17365D] text-white text-xs font-semibold hover:bg-[#102A43] transition-colors"
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
