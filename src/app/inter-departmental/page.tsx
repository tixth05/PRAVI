'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { InfrastructureRequest } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useApp } from '@/context/AppContext';
import { 
  Send, 
  Plus, 
  Search, 
  Filter, 
  Building2, 
  MapPin, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  ChevronRight, 
  ArrowRight,
  Clock,
  Layers
} from 'lucide-react';

export default function InterDepartmentalPage() {
  const router = useRouter();
  const { currentUser, refreshKey, triggerRefresh, showToast } = useApp();
  const [requests, setRequests] = useState<InfrastructureRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  // Review & Convert Modal State
  const [reviewingReq, setReviewingReq] = useState<InfrastructureRequest | null>(null);
  const [projectTitle, setProjectTitle] = useState('');
  const [targetDate, setTargetDate] = useState('2027-12-31');
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    fetch('/api/requests')
      .then(res => res.json())
      .then(json => {
        if (json.success) setRequests(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const filteredRequests = requests.filter(r => {
    return selectedStatus === 'ALL' || r.status === selectedStatus;
  });

  const handleOpenReview = (req: InfrastructureRequest) => {
    setReviewingReq(req);
    setProjectTitle(req.title.replace(' (Demo Data)', ' — Demo'));
  };

  const handleApproveAndCreateProject = async () => {
    if (!reviewingReq) return;

    try {
      setIsConverting(true);
      const res = await fetch(`/api/requests/${reviewingReq.id}/convert-to-project`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          overrides: {
            projectName: projectTitle,
            targetCompletionDate: targetDate
          },
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            role: currentUser.role
          }
        })
      });

      const data = await res.json();
      if (data.success && data.data) {
        showToast(
          'success', 
          'Project Created', 
          `Request approved! Active Project ${data.data.project.code} created. Statutory Western Railway clearance blocker seeded.`
        );
        setReviewingReq(null);
        triggerRefresh();
        router.push(`/projects/${data.data.project.id}`);
      } else {
        showToast('error', 'Conversion Failed', data.error);
      }
    } catch (e: any) {
      showToast('error', 'Error', e.message);
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Send className="w-6 h-6 text-gov-700 dark:text-gov-400" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              Inter-Departmental Infrastructure Requests Hub
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Initiate, coordinate, and convert inter-agency infrastructure demands (Tourism, Water, Power, Health) into R&B projects.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/inter-departmental/new-request">
            <Button variant="primary" size="md" icon={<Plus className="w-4 h-4" />}>
              + Submit New Infrastructure Request
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Status Bar */}
      <div className="bg-white dark:bg-slate-850 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto shadow-xs">
        <span className="text-xs font-semibold text-slate-500 shrink-0">Filter Status:</span>
        {['ALL', 'SUBMITTED', 'CONVERTED_TO_PROJECT', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'].map(s => (
          <button
            key={s}
            onClick={() => setSelectedStatus(s)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedStatus === s
                ? 'bg-gov-700 text-white dark:bg-gov-600 font-bold'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="py-12 text-center text-slate-500">Loading infrastructure requests...</div>
      ) : filteredRequests.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800">
          <Send className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No requests match the selected filter</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => {
            const isSouDemo = req.id === 'req-sou-01';
            const isSubmitted = req.status === 'SUBMITTED';
            const isConverted = req.status === 'CONVERTED_TO_PROJECT';

            return (
              <div
                key={req.id}
                className={`bg-white dark:bg-slate-850 rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${
                  isSubmitted
                    ? 'border-gov-400 dark:border-gov-600 ring-1 ring-gov-400/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-mono text-xs font-black px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                        {req.code}
                      </span>
                      <StatusBadge status={req.status} size="sm" />
                      <span className="text-xs font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded">
                        Requestor: {req.requestingDepartmentName}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      {req.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed max-w-4xl">
                      {req.description}
                    </p>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <div>Contact: <strong className="text-slate-800 dark:text-slate-200">{req.requestorName} ({req.requestorDesignation})</strong></div>
                      <div>Corridor Location: <strong className="text-slate-800 dark:text-slate-200">{req.location?.corridor || req.location?.city || 'Gujarat Corridor'}</strong></div>
                      <div>Estimated Scope: <strong className="text-slate-800 dark:text-slate-200">{req.expectedScope || 'State Capital Works'}</strong></div>
                    </div>

                    {req.knownDependencies && req.knownDependencies.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Identified Cross-Agency Dependencies:</span>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {req.knownDependencies.map((dep, i) => (
                            <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              • {dep}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="shrink-0 flex flex-col sm:flex-row lg:flex-col gap-2 pt-2 lg:pt-0">
                    {isSubmitted ? (
                      <Button
                        variant="primary"
                        size="md"
                        icon={<CheckCircle2 className="w-4 h-4" />}
                        onClick={() => handleOpenReview(req)}
                      >
                        Technical Review & Create Project →
                      </Button>
                    ) : isConverted && req.convertedProjectId ? (
                      <Link href={`/projects/${req.convertedProjectId}`}>
                        <Button size="md" variant="outline" icon={<ChevronRight className="w-4 h-4" />}>
                          Open Linked Project 360
                        </Button>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* R&B TECHNICAL REVIEW & CONVERT TO PROJECT MODAL */}
      <Modal
        isOpen={!!reviewingReq}
        onClose={() => setReviewingReq(null)}
        title="R&B Technical Review & Project Conversion"
        subtitle={`Request: ${reviewingReq?.code} - ${reviewingReq?.title}`}
        size="lg"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1">
            <div><strong>Requesting Agency:</strong> {reviewingReq?.requestingDepartmentName}</div>
            <div><strong>Reviewing Officer:</strong> {currentUser.name} ({currentUser.designation})</div>
            <div><strong>Location:</strong> {reviewingReq?.location?.corridor || reviewingReq?.location?.city || 'Gujarat Corridor'}</div>
            <div><strong>Requested Scope:</strong> {reviewingReq?.expectedScope || 'State Capital Works'}</div>
          </div>

          <div className="p-3 bg-gov-50 dark:bg-gov-950/40 rounded-lg border border-gov-200 dark:border-gov-800 text-xs text-gov-900 dark:text-gov-200 leading-relaxed">
            <strong>System Action:</strong> Approving this request will create an active R&B Project, seed the required statutory cross-department clearances (including the Western Railway ROB Overpass NOC as a <strong>BLOCKING</strong> prerequisite), and open the Tender pipeline.
          </div>

          <div>
            <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
              Project Name in State Infrastructure Registry:
            </label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Target Completion Date</label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full p-2.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">Assigned PM</label>
              <input
                type="text"
                disabled
                value={currentUser.name}
                className="w-full p-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setReviewingReq(null)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              isLoading={isConverting}
              onClick={handleApproveAndCreateProject}
            >
              ✓ Approve & Create Project
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
