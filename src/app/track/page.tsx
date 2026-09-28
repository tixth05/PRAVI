'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';

function TrackContent() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get('ref') || 'REQ-2026-SOU-01';

  const [refInput, setRefInput] = useState(initialRef);
  const [activeRef, setActiveRef] = useState(initialRef);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<{
    type: 'REQUEST' | 'PROJECT' | 'NOT_FOUND';
    title?: string;
    code?: string;
    currentStep?: string;
    currentExplanation?: string;
    nextStep?: string;
    department?: string;
    location?: string;
    clearances?: { name: string; dept: string; status: 'APPROVED' | 'PENDING' | 'IN_REVIEW' }[];
    steps?: { name: string; status: 'DONE' | 'CURRENT' | 'UPCOMING' }[];
    projectId?: string;
  } | null>(null);

  const fetchTrackData = (query: string) => {
    const q = query.trim().toUpperCase();
    if (!q) return;

    setLoading(true);
    Promise.all([
      fetch('/api/requests').then(r => r.json()),
      fetch('/api/projects').then(r => r.json())
    ]).then(([reqRes, prjRes]) => {
      // 1. Check Requests
      if (reqRes.success && reqRes.data) {
        const req = reqRes.data.find((r: any) => r.code?.toUpperCase() === q || r.id === query.toLowerCase());
        if (req) {
          const isConverted = req.status === 'CONVERTED_TO_PROJECT' || req.status === 'APPROVED_INTO_PROJECT';

          setData({
            type: 'REQUEST',
            code: req.code,
            title: req.title,
            department: req.requestingDepartmentName,
            location: req.location?.corridor
              ? `${req.location.corridor}${req.location.city ? `, ${req.location.city}` : ''}`
              : req.location?.city || 'Gujarat Corridor',
            currentStep: isConverted ? 'Required Clearances' : 'Department Review',
            currentExplanation: isConverted
              ? 'Roads & Buildings is coordinating statutory clearance for the railway overpass before tendering.'
              : 'Roads & Buildings is reviewing the feasibility and alignment of your request.',
            nextStep: isConverted ? 'Tender & Contractor Bidding' : 'Technical Assessment',
            projectId: req.convertedProjectId || 'prj-sou-01',
            clearances: [
              { name: 'Western Railway Overpass (ROB) Clearance', dept: 'Western Railway', status: 'PENDING' },
              { name: 'Water Pipeline Shifting', dept: 'Water Resources', status: 'APPROVED' },
              { name: 'Electricity Line Elevation', dept: 'Electricity Dept', status: 'APPROVED' }
            ],
            steps: [
              { name: 'Request Submitted', status: 'DONE' },
              { name: 'Department Review', status: isConverted ? 'DONE' : 'CURRENT' },
              { name: 'Technical Assessment', status: isConverted ? 'DONE' : 'UPCOMING' },
              { name: 'Required Clearances', status: isConverted ? 'CURRENT' : 'UPCOMING' },
              { name: 'Tender', status: 'UPCOMING' },
              { name: 'Construction', status: 'UPCOMING' },
              { name: 'Inspection', status: 'UPCOMING' },
              { name: 'Completion', status: 'UPCOMING' }
            ]
          });
          setLoading(false);
          return;
        }
      }

      // 2. Check Projects
      if (prjRes.success && prjRes.data) {
        const prj = prjRes.data.find((p: any) => p.code?.toUpperCase() === q || p.id === query.toLowerCase());
        if (prj) {
          const stage = prj.lifecycleStage;
          const isConstruction = stage === 'BUILD_INSTALL' || stage === 'EXECUTION_CONSTRUCTION';
          const isOperate = stage === 'OPERATE' || stage === 'OPERATIONAL_MAINTENANCE';
          const isTender = stage === 'PROCUREMENT_TENDER' || stage === 'PROCUREMENT_TENDERING';
          const isClearance = stage === 'APPROVALS_DEPENDENCIES';

          setData({
            type: 'PROJECT',
            code: prj.code,
            title: prj.name,
            department: prj.ownerDepartmentName,
            location: prj.location?.corridor || 'Gujarat',
            currentStep: isOperate ? 'Operational' : isConstruction ? 'Construction' : isTender ? 'Tender' : 'Required Clearances',
            currentExplanation: isOperate
              ? 'Work complete. Infrastructure is operational under regular surveillance.'
              : isConstruction
              ? 'Contractor mobilized on site. Civil construction and foundation work in progress.'
              : isTender
              ? 'Tender notice published. Contractor technical bids are under evaluation.'
              : 'Railway approval is required before tendering can begin.',
            nextStep: isOperate ? 'Routine Maintenance' : isConstruction ? 'Inspection' : isTender ? 'Construction' : 'Tender',
            projectId: prj.id,
            clearances: [
              { name: 'Western Railway Overpass (ROB) Clearance', dept: 'Western Railway', status: isTender || isConstruction || isOperate ? 'APPROVED' : 'PENDING' },
              { name: 'Water Pipeline Utility Shifting', dept: 'Water Resources', status: 'APPROVED' },
              { name: 'Power Line Elevation', dept: 'Electricity Dept', status: 'APPROVED' }
            ],
            steps: [
              { name: 'Request Submitted', status: 'DONE' },
              { name: 'Department Review', status: 'DONE' },
              { name: 'Technical Assessment', status: 'DONE' },
              { name: 'Required Clearances', status: isClearance ? 'CURRENT' : 'DONE' },
              { name: 'Tender', status: isTender ? 'CURRENT' : (isConstruction || isOperate ? 'DONE' : 'UPCOMING') },
              { name: 'Construction', status: isConstruction ? 'CURRENT' : (isOperate ? 'DONE' : 'UPCOMING') },
              { name: 'Inspection', status: isOperate ? 'DONE' : 'UPCOMING' },
              { name: 'Completion', status: isOperate ? 'CURRENT' : 'UPCOMING' }
            ]
          });
          setLoading(false);
          return;
        }
      }

      // Not found
      setData({ type: 'NOT_FOUND', code: query });
      setLoading(false);
    }).catch(() => {
      setData({ type: 'NOT_FOUND', code: query });
      setLoading(false);
    });
  };

  useEffect(() => {
    if (activeRef) fetchTrackData(activeRef);
  }, [activeRef]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (refInput.trim()) {
      setActiveRef(refInput.trim());
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-6 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="text-xs text-[#5E6B7A]">
          <Link href="/" className="hover:underline">Home</Link> &middot; <span>Track Application</span>
        </div>
        <h1 className="text-3xl font-bold text-[#102A43]">
          Track Application
        </h1>
        <p className="text-base text-[#5E6B7A]">
          Check the current progress, active clearances, and next steps for your infrastructure request.
        </p>
      </div>

      {/* Reference Input Box */}
      <div className="bg-white p-5 rounded-lg border border-[#D8DEE6] shadow-xs">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            placeholder="Enter reference number (e.g. REQ-2026-SOU-01 or PRJ-SOU-01)"
            className="w-full text-base p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] font-mono focus:border-[#17365D] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-sm shrink-0 transition-colors flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        <div className="mt-3 flex items-center gap-2 text-xs text-[#5E6B7A]">
          <span>Try sample reference:</span>
          <button
            type="button"
            onClick={() => { setRefInput('REQ-2026-SOU-01'); setActiveRef('REQ-2026-SOU-01'); }}
            className="font-mono font-bold text-[#17365D] hover:underline"
          >
            REQ-2026-SOU-01
          </button>
          <span>&middot;</span>
          <button
            type="button"
            onClick={() => { setRefInput('PRJ-SOU-01'); setActiveRef('PRJ-SOU-01'); }}
            className="font-mono font-bold text-[#17365D] hover:underline"
          >
            PRJ-SOU-01
          </button>
        </div>
      </div>

      {/* TRACKING RESULTS */}
      {loading ? (
        <div className="py-12 text-center text-[#5E6B7A]">
          <div className="w-8 h-8 border-3 border-[#17365D] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm">Looking up application progress...</p>
        </div>
      ) : data?.type === 'NOT_FOUND' ? (
        <div className="p-8 text-center bg-white rounded-lg border border-[#D8DEE6]">
          <h3 className="font-bold text-lg text-[#102A43]">No Records Found</h3>
          <p className="text-sm text-[#5E6B7A] mt-1">
            No request or project matches reference <strong className="font-mono">{data.code}</strong>. Please verify the number.
          </p>
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Main Status & Current Step Card */}
          <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-[#D8DEE6] pb-4">
              <div>
                <div className="text-xs uppercase font-bold text-[#5E6B7A]">Application Reference</div>
                <div className="text-2xl font-bold font-mono text-[#17365D] mt-0.5">{data.code}</div>
                <h2 className="text-xl font-bold text-[#102A43] mt-2">{data.title}</h2>
                <div className="text-sm text-[#5E6B7A] mt-0.5">{data.department} &middot; {data.location}</div>
              </div>
            </div>

            {/* Current Step & Next Step */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[#F5F7FA] border border-[#D8DEE6] space-y-1">
                <div className="text-xs uppercase font-bold text-[#17365D]">Current Step</div>
                <div className="text-lg font-bold text-[#102A43]">{data.currentStep}</div>
                <p className="text-xs text-[#5E6B7A] leading-relaxed pt-1">
                  {data.currentExplanation}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#F5F7FA] border border-[#D8DEE6] space-y-1">
                <div className="text-xs uppercase font-bold text-[#5E6B7A]">Next Step</div>
                <div className="text-lg font-bold text-[#102A43]">{data.nextStep}</div>
                <p className="text-xs text-[#5E6B7A] leading-relaxed pt-1">
                  Will begin automatically once all prerequisites for {data.currentStep} are completed.
                </p>
              </div>
            </div>

            {/* Project Progress Stepper */}
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                Project Progress
              </h3>

              <div className="space-y-2">
                {data.steps?.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-sm">
                    <span className="shrink-0 w-6 text-center font-bold">
                      {step.status === 'DONE' ? (
                        <span className="text-[#2E7D32]">✓</span>
                      ) : step.status === 'CURRENT' ? (
                        <span className="text-[#D99A2B]">●</span>
                      ) : (
                        <span className="text-[#D8DEE6]">○</span>
                      )}
                    </span>
                    <span className={`${
                      step.status === 'DONE' ? 'text-[#2E7D32] font-medium' :
                      step.status === 'CURRENT' ? 'text-[#102A43] font-bold' :
                      'text-[#5E6B7A]'
                    }`}>
                      {step.name}
                    </span>
                    {step.status === 'CURRENT' && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#D99A2B]/15 text-[#A15C00]">
                        In Progress
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Clearances Status */}
            {data.clearances && data.clearances.length > 0 && (
              <div className="border-t border-[#D8DEE6] pt-4 space-y-3">
                <h3 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                  Required Clearances Status
                </h3>
                <div className="space-y-2">
                  {data.clearances.map((c, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded bg-[#F5F7FA] border border-[#D8DEE6] text-xs">
                      <div>
                        <div className="font-semibold text-[#182230]">{c.name}</div>
                        <div className="text-[#5E6B7A]">{c.dept}</div>
                      </div>
                      <span className={`font-semibold px-2 py-1 rounded ${
                        c.status === 'APPROVED' ? 'bg-[#2E7D32]/10 text-[#2E7D32]' : 'bg-[#D99A2B]/10 text-[#A15C00]'
                      }`}>
                        {c.status === 'APPROVED' ? '✓ Approved' : '● Pending Clearance'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* View Full Project Link */}
            {data.projectId && (
              <div className="pt-2 text-right">
                <Link
                  href={`/projects/${data.projectId}`}
                  className="text-sm font-semibold text-[#17365D] hover:underline"
                >
                  View Public Project Summary &rarr;
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function TrackApplicationPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-[#5E6B7A]">Loading tracking...</div>}>
      <TrackContent />
    </Suspense>
  );
}
