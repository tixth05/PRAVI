'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Tender, TenderApplication } from '@/types';
import { StatusBadge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useApp } from '@/context/AppContext';
import { 
  FileSpreadsheet, 
  Building2, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Sparkles, 
  ArrowLeft, 
  Upload, 
  DollarSign, 
  ShieldCheck, 
  Trophy, 
  ArrowRight,
  ExternalLink,
  Briefcase,
  Layers,
  UserCheck,
  FileCheck
} from 'lucide-react';

interface TenderDetail extends Tender {
  applications: TenderApplication[];
}

export default function TenderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { id } = resolvedParams;
  const router = useRouter();
  const pathname = usePathname();
  const isPortalRoute = pathname?.startsWith('/portal');
  const tendersBackLink = isPortalRoute ? '/portal/tenders' : '/tenders';
  const { currentUser, showToast, triggerRefresh, refreshKey } = useApp();

  const [tender, setTender] = useState<TenderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Application Modal & 6-step Wizard State
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [submittingBid, setSubmittingBid] = useState(false);
  const [awardingBidId, setAwardingBidId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    contractorId: currentUser.id || 'usr-contractor-01',
    contractorName: currentUser.role === 'CONTRACTOR' ? currentUser.name : 'Desai Heavy Civil & Highway Infrastructure Ltd.',
    contractorRegistrationNo: 'G-PWD-EPC-CLASS1-2024-8891',
    contactPerson: currentUser.name,
    contactEmail: currentUser.email,
    contactPhone: '+91 98254 99110',
    commercialBidInr: 3680000000, // 368 Cr default
    technicalEligibilityCompliant: true,
    proposedTimelineMonths: 22,
    machineryAvailable: true,
    experienceProofYears: 18,
    antiCollusionAccepted: true,
    integrityPactSigned: true,
    documents: [
      { id: 'doc-bid-1', name: 'Valid Class-1 Highway EPC License.pdf', type: 'LICENSE' },
      { id: 'doc-bid-2', name: 'Audited 3-Year Balance Sheet & Solvency.pdf', type: 'FINANCIAL' },
      { id: 'doc-bid-3', name: 'ROB Grade Separation Past Experience Certificates.pdf', type: 'TECHNICAL' },
      { id: 'doc-bid-4', name: '₹7.6 Cr Earnest Money Bank Guarantee.pdf', type: 'EMD_RECEIPT' }
    ]
  });

  const loadTender = () => {
    setLoading(true);
    fetch(`/api/tenders/${id}`)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setTender(json.data);
        } else {
          setError(json.error || 'Failed to load tender');
        }
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTender();
  }, [id, refreshKey]);

  // Handle Bid Application Submission
  const handleSubmitBid = async () => {
    if (!formData.contractorName || !formData.commercialBidInr) {
      showToast('error', 'Validation Error', 'Please complete all mandatory fields');
      return;
    }

    setSubmittingBid(true);
    try {
      const payload = {
        applicationData: {
          contractorId: formData.contractorId,
          contractorName: formData.contractorName,
          contractorRegistrationNo: formData.contractorRegistrationNo,
          contactPerson: formData.contactPerson,
          contactEmail: formData.contactEmail,
          contactPhone: formData.contactPhone,
          commercialBidInr: Number(formData.commercialBidInr),
          technicalEligibilityCompliant: formData.technicalEligibilityCompliant,
          proposedTimelineMonths: Number(formData.proposedTimelineMonths),
          documents: formData.documents
        },
        actor: {
          id: currentUser.id,
          name: currentUser.name,
          role: currentUser.role
        }
      };

      const res = await fetch(`/api/tenders/${id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        showToast('success', 'Bid Submitted', 'Bid application successfully submitted to e-procurement cell!');
        setIsApplyModalOpen(false);
        setCurrentStep(1);
        triggerRefresh();
        loadTender();
      } else {
        showToast('error', 'Submission Failed', data.error || 'Failed to submit bid');
      }
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Error submitting bid');
    } finally {
      setSubmittingBid(false);
    }
  };

  // Handle Contract Award Action
  const handleAwardContract = async (applicationId: string, contractorName: string) => {
    const confirmed = window.confirm(
      `Confirm awarding Tender ${tender?.code} to ${contractorName}?\n\nThis will:\n1. Mark the Tender as AWARDED\n2. Advance the linked Project to Construction Stage (BUILD_INSTALL)\n3. Notify the contractor and log an audit event.`
    );
    if (!confirmed) return;

    setAwardingBidId(applicationId);
    try {
      const res = await fetch(`/api/tenders/${id}/award`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          actor: {
            id: currentUser.id,
            name: currentUser.name,
            role: currentUser.role
          }
        })
      });

      const json = await res.json();
      if (json.success) {
        showToast('success', 'Contract Awarded', `Tender officially awarded to ${contractorName}! Project moved to Construction.`);
        triggerRefresh();
        loadTender();
      } else {
        showToast('error', 'Award Failed', json.error || 'Failed to award tender');
      }
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Error awarding tender');
    } finally {
      setAwardingBidId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-gov-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold">Loading Tender Specification & Bidding Pipeline...</p>
      </div>
    );
  }

  if (error || !tender) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-850 rounded-xl border border-rose-200 dark:border-rose-900">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Tender Not Found</h2>
        <p className="text-sm text-slate-500 mt-1">{error || 'The requested tender does not exist.'}</p>
        <Link href="/tenders" className="mt-4 inline-block">
          <Button variant="outline" size="sm" icon={<ArrowLeft className="w-4 h-4" />}>
            Back to Tenders Pipeline
          </Button>
        </Link>
      </div>
    );
  }

  const isContractor = currentUser?.role === 'CONTRACTOR';
  const isGovAdmin = currentUser?.role === 'GOVERNMENT_ADMIN';
  const isDeptOfficer = currentUser?.role === 'DEPARTMENT_OFFICER';
  const isAuthorizedOfficer = isGovAdmin || (isDeptOfficer && (currentUser.department === 'TRANSPORT_HIGHWAYS' || currentUser.department === 'ADMIN' || currentUser.department === tender.department));
  const isFieldEngineer = currentUser?.role === 'FIELD_ENGINEER';
  const isPublicViewer = !currentUser || (!isContractor && !isAuthorizedOfficer && !isFieldEngineer);

  const myBid = isContractor ? tender.applications?.find(a => a.contractorId === currentUser.id) : null;
  const hasAlreadyApplied = Boolean(myBid);
  const isAwarded = tender.status === 'AWARDED';

  return (
    <div className="space-y-6 pb-12">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link href={tendersBackLink} className="text-xs font-semibold text-gov-700 dark:text-gov-400 hover:underline flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Tenders {isPortalRoute ? 'Desk' : 'Portal'}
        </Link>
        <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-300">
          Tender ID: {tender.code || tender.id}
        </span>
      </div>

      {/* Main Header Banner */}
      <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-black px-2.5 py-1 rounded bg-gov-100 text-gov-900 dark:bg-gov-950 dark:text-gov-200">
                {tender.code}
              </span>
              <StatusBadge status={tender.status} size="md" />
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                Department: {tender.departmentName}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {tender.title}
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
              {tender.description}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-gov-600" />
                Linked Project:{' '}
                <Link href={isPortalRoute ? `/portal/projects/${tender.projectId}` : `/projects/${tender.projectId}`} className="text-gov-700 dark:text-gov-400 font-bold hover:underline">
                  {tender.projectName} ↗
                </Link>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                Published: {tender.publishDate}
              </span>
              <span className="flex items-center gap-1.5 text-rose-600 font-bold">
                <Clock className="w-4 h-4" />
                Deadline: {tender.submissionDeadline}
              </span>
            </div>
          </div>

          {/* Action Box */}
          <div className="shrink-0 flex flex-col gap-3 min-w-[240px] bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="text-xs text-slate-500">Estimated Project Value</div>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
              ₹ {(tender.estimatedValueInr / 10000000).toFixed(2)} Cr
            </div>
            <div className="text-[11px] text-slate-500">
              EMD Deposit: <strong>₹ {(tender.earnestMoneyDepositInr / 10000000).toFixed(2)} Cr (2.0%)</strong>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              {isAwarded ? (
                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <Trophy className="w-4 h-4 text-emerald-600" /> Contract Awarded
                  </div>
                  <div className="text-[11px] mt-1">
                    Winner: <strong>{tender.awardedContractorName}</strong>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Amount: ₹ {((tender.awardedAmountInr || 0) / 10000000).toFixed(2)} Cr
                  </div>
                </div>
              ) : isContractor ? (
                <Button
                  variant="primary"
                  size="md"
                  className="w-full justify-center shadow-md bg-gradient-to-r from-gov-700 to-gov-800 hover:from-gov-800 hover:to-gov-900"
                  icon={<Sparkles className="w-4 h-4" />}
                  onClick={() => setIsApplyModalOpen(true)}
                >
                  {hasAlreadyApplied ? 'Submit Revision / New Bid' : 'Apply For Tender (Bid Now)'}
                </Button>
              ) : isAuthorizedOfficer ? (
                <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs">
                  <span className="font-bold">Evaluation Desk Active</span>
                  <p className="text-[11px] text-blue-700 dark:text-blue-300 mt-0.5">
                    {tender.applications?.length || 0} competitive EPC bids available for review below.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link href="/login" className="block">
                    <Button
                      variant="primary"
                      size="sm"
                      className="w-full justify-center bg-[#17365D] hover:bg-[#102A43] text-white"
                      icon={<ShieldCheck className="w-3.5 h-3.5" />}
                    >
                      Contractor Login to Bid
                    </Button>
                  </Link>
                  <p className="text-[10px] text-slate-500 text-center">
                    Registered EPC contractors may sign in to submit technical bids.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Scope of Work & Criteria */}
        <div className="lg:col-span-2 space-y-6">
          {/* Scope of Work */}
          <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
              <Briefcase className="w-4 h-4 text-gov-600" />
              Detailed Technical Scope of Work (EPC)
            </h2>
            <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
              {tender.scopeOfWork}
            </div>
          </div>

          {/* Mandatory Submission Documents Checklist */}
          <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
              <FileCheck className="w-4 h-4 text-gov-600" />
              Mandatory Qualifying Documents & Eligibility Criteria
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm">
              {tender.requiredDocuments.map((doc, idx) => (
                <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* =========================================================
              ROLE-BASED TENDER SECTION (STRICT PRIVACY ENFORCEMENT)
              ========================================================= */}

          {/* 1. AUTHORIZED DEPARTMENT OFFICER & IAS: Full Evaluation & Award Desk */}
          {isAuthorizedOfficer && (
            <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-gov-600" />
                    Bid Evaluation &amp; Contract Award Desk ({tender.applications?.length || 0})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Official administrative review of submitted EPC bids, technical compliance, and statutory award.
                  </p>
                </div>
              </div>

              {(!tender.applications || tender.applications.length === 0) ? (
                <div className="py-8 text-center bg-slate-50 dark:bg-slate-900 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                  <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No contractor bids submitted yet</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Bids will appear here in sealed order as contractors submit via e-procurement.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tender.applications.map((app) => {
                    const isWinner = app.status === 'AWARDED' || (tender.awardedContractorName === app.contractorName);

                    return (
                      <div
                        key={app.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isWinner
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700 ring-1 ring-emerald-400/40'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                {app.contractorName}
                              </span>
                              <StatusBadge status={app.status} size="sm" />
                              {isWinner && (
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-600 text-white flex items-center gap-1">
                                  <Trophy className="w-3 h-3" /> WINNER / CONTRACT AWARDED
                                </span>
                              )}
                            </div>

                            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-1">
                              <span>Reg: <strong className="font-mono text-slate-700 dark:text-slate-300">{app.contractorRegistrationNo}</strong></span>
                              <span>• Contact: <strong>{app.contactPerson}</strong> ({app.contactPhone})</span>
                              <span>• Submitted: <strong>{new Date(app.submittedAt).toLocaleDateString()}</strong></span>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                              <div className="bg-white dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700">
                                Commercial Bid: <strong className="text-emerald-700 dark:text-emerald-400 font-bold font-mono">₹ {(app.commercialBidInr / 10000000).toFixed(2)} Cr</strong>
                              </div>
                              <div className="bg-white dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700">
                                Proposed Duration: <strong>{app.proposedTimelineMonths} Months</strong>
                              </div>
                              <div className="bg-white dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Technical Eligibility Verified
                              </div>
                            </div>
                          </div>

                          {/* Award Button for Authorized Officer */}
                          {!isAwarded && (
                            <div className="shrink-0 pt-2 sm:pt-0">
                              <Button
                                variant="primary"
                                size="sm"
                                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
                                icon={<Trophy className="w-3.5 h-3.5" />}
                                isLoading={awardingBidId === app.id}
                                onClick={() => handleAwardContract(app.id, app.contractorName)}
                              >
                                Award Contract (EPC)
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 2. CONTRACTOR VIEW: Isolated Own Submission Only */}
          {isContractor && (
            <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-gov-600" />
                    My Contractor Bid Submission (Confidential)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Bidding data is strictly sealed. Competitor proposals are sealed per State e-Procurement rules.
                  </p>
                </div>

                {!isAwarded && !myBid && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setIsApplyModalOpen(true)}
                    icon={<Upload className="w-3.5 h-3.5" />}
                  >
                    Submit Bid
                  </Button>
                )}
              </div>

              {myBid ? (
                <div className="p-4 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                        {myBid.contractorName}
                      </div>
                      <div className="text-xs text-slate-500">
                        Reg: <span className="font-mono text-slate-700 dark:text-slate-300">{myBid.contractorRegistrationNo}</span>
                      </div>
                    </div>
                    <StatusBadge status={myBid.status} size="sm" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs pt-2">
                    <div className="bg-white dark:bg-slate-800 p-2.5 rounded border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Your Commercial Bid</span>
                      <strong className="text-emerald-700 dark:text-emerald-400 font-mono font-bold text-sm">
                        ₹ {(myBid.commercialBidInr / 10000000).toFixed(2)} Cr
                      </strong>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-2.5 rounded border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Proposed Duration</span>
                      <strong className="text-slate-800 dark:text-slate-200 text-sm">
                        {myBid.proposedTimelineMonths} Months
                      </strong>
                    </div>
                    <div className="bg-white dark:bg-slate-800 p-2.5 rounded border border-slate-200 dark:border-slate-700">
                      <span className="text-slate-500 block text-[10px] uppercase font-bold">Eligibility Check</span>
                      <span className="text-emerald-600 font-bold text-xs flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-500 border-t border-slate-200 dark:border-slate-700 pt-2">
                    Submitted on: <strong>{new Date(myBid.submittedAt).toLocaleString()}</strong> &middot; Confirmation Code: <strong className="font-mono">BID-{myBid.id.slice(0, 8).toUpperCase()}</strong>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center bg-slate-50 dark:bg-slate-900 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                  <Briefcase className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No Bid Submitted by Your Firm Yet</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Submission deadline: {tender.submissionDeadline}.</p>
                  {!isAwarded && (
                    <Button
                      variant="primary"
                      size="sm"
                      className="mt-3"
                      onClick={() => setIsApplyModalOpen(true)}
                    >
                      Submit EPC Bid Application Now
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. FIELD ENGINEER VIEW: Technical Parameters & Surveillance Scope */}
          {isFieldEngineer && (
            <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-gov-600" />
                Technical Specifications &amp; Quality Surveillance Scope
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                As Quality Assurance &amp; Field Engineer, your surveillance encompasses material testing, compaction density compliance, and pavement thickness per IRC:37-2018 guidelines once EPC award is executed.
              </p>
              <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
                <strong>Quality Inspection Protocol:</strong> Foundation depth verification, reinforcement bar mill test certificates, and ready-mix concrete cube crush test (7-day and 28-day) mandatory before progress billing.
              </div>
            </div>
          )}

          {/* 4. PUBLIC & UNAUTHENTICATED VIEW: Official Notice & Instructions (ZERO BIDS COMPONENT) */}
          {isPublicViewer && (
            <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gov-600" />
                Notice Inviting Tender &amp; Bidding Protocols
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                This is an official public tender notice published under the Gujarat Infrastructure Development Framework. Commercial bids and technical proposals are sealed and encrypted in the state e-procurement vault.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Contractor Eligibility</div>
                  <div className="text-slate-600 dark:text-slate-400">Class-1 (Super Special) Highway &amp; Bridge EPC registered contractors only.</div>
                </div>
                <div className="p-3 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="font-bold text-slate-800 dark:text-slate-200 mb-1">Sealed Commercial Bids</div>
                  <div className="text-slate-600 dark:text-slate-400">Bids remain sealed until public electronic opening ceremony by Chief Engineer.</div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-gov-50 dark:bg-gov-950/30 border border-gov-200 dark:border-gov-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-gov-900 dark:text-gov-200">
                  <strong>Registered EPC Contractors:</strong> Please sign in with your enterprise credentials to lodge bidding documents.
                </div>
                <Link href="/login" className="shrink-0">
                  <Button variant="primary" size="sm" className="bg-[#17365D] hover:bg-[#102A43] text-white">
                    Sign In to Bid
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Key Parameters & Authority Contact */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-gov-600" />
              Procurement Specifications
            </h3>
            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Contract Type</span>
                <strong className="text-slate-800 dark:text-slate-200">EPC (Engineering, Procurement, Construction)</strong>
              </div>
              <div className="flex justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Asset Category</span>
                <strong className="text-slate-800 dark:text-slate-200">{tender.category}</strong>
              </div>
              <div className="flex justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Tender Fee</span>
                <strong className="text-slate-800 dark:text-slate-200">₹ 25,000 (Non-refundable)</strong>
              </div>
              <div className="flex justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Bid Validity</span>
                <strong className="text-slate-800 dark:text-slate-200">180 Days</strong>
              </div>
              <div className="flex justify-between pb-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>Defects Liability Period</span>
                <strong className="text-slate-800 dark:text-slate-200">36 Months Post Handover</strong>
              </div>
            </div>
          </div>

          {/* Sponsoring Authority */}
          <div className="bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">
              Tender Inviting Authority
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Executive Engineer (State Highway Division - I)<br />
              Roads & Buildings Department, Government of Gujarat<br />
              Nirman Bhavan, Gandhinagar - 382010
            </p>
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <Link href={`/projects/${tender.projectId}`}>
                <Button variant="outline" size="sm" className="w-full justify-center" icon={<ExternalLink className="w-3.5 h-3.5" />}>
                  View Full Project 360
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 6-STEP CONTRACTOR BID APPLICATION MODAL */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="Submit Contractor Bid Application (EPC Procurement)"
        size="lg"
      >
        <div className="space-y-6">
          {/* Step Progress Tracker */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-2">
              <span>Step {currentStep} of 6</span>
              <span className="text-gov-700 dark:text-gov-400 font-bold">
                {currentStep === 1 && 'Contractor Identity'}
                {currentStep === 2 && 'Technical Eligibility'}
                {currentStep === 3 && 'Document Uploads'}
                {currentStep === 4 && 'Commercial Financial Bid'}
                {currentStep === 5 && 'Integrity Declarations'}
                {currentStep === 6 && 'Review & Cryptographic Submit'}
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gov-600 h-full transition-all duration-300"
                style={{ width: `${(currentStep / 6) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* STEP 1: CONTRACTOR DETAILS */}
          {currentStep === 1 && (
            <div className="space-y-4 text-xs sm:text-sm">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Step 1: Contractor & Corporate Entity Identification</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Company / Firm Legal Name *</label>
                  <input
                    type="text"
                    value={formData.contractorName}
                    onChange={(e) => setFormData({ ...formData, contractorName: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    placeholder="e.g. Larsen & Toubro / Patel Infrastructure Ltd."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">PWD EPC Class-1 Reg No. *</label>
                  <input
                    type="text"
                    value={formData.contractorRegistrationNo}
                    onChange={(e) => setFormData({ ...formData, contractorRegistrationNo: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Authorized Contact Person</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Official Email</label>
                  <input
                    type="email"
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.contactPhone}
                    onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: TECHNICAL ELIGIBILITY */}
          {currentStep === 2 && (
            <div className="space-y-4 text-xs sm:text-sm">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Step 2: Technical Qualification & Plant Machinery</h4>

              <div className="space-y-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.technicalEligibilityCompliant}
                    onChange={(e) => setFormData({ ...formData, technicalEligibilityCompliant: e.target.checked })}
                    className="w-4 h-4 rounded text-gov-600 focus:ring-gov-500"
                  />
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100 block">Class-1 Super Structure & ROB Experience Certified</strong>
                    <span className="text-slate-500 text-xs">Firm has completed at least 2 highway overpass/bridge projects exceeding ₹150 Cr in past 5 years.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-slate-200 dark:border-slate-800">
                  <input
                    type="checkbox"
                    checked={formData.machineryAvailable}
                    onChange={(e) => setFormData({ ...formData, machineryAvailable: e.target.checked })}
                    className="w-4 h-4 rounded text-gov-600 focus:ring-gov-500"
                  />
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100 block">Dedicated Plant & Heavy Machinery Mobilization Guarantee</strong>
                    <span className="text-slate-500 text-xs">Owns automated sensor pavers, batching plants (120 m³/hr), and soil compaction rollers.</span>
                  </div>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Years of Highway / Infrastructure Contracting Experience
                </label>
                <input
                  type="number"
                  value={formData.experienceProofYears}
                  onChange={(e) => setFormData({ ...formData, experienceProofYears: Number(e.target.value) })}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          )}

          {/* STEP 3: DOCUMENT UPLOADS */}
          {currentStep === 3 && (
            <div className="space-y-4 text-xs sm:text-sm">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Step 3: Statutory Document Proofs & Bank Guarantee</h4>
              <p className="text-slate-500 text-xs">
                All statutory certificates must be digitally signed and verified against Gujarat e-Procurement credentials.
              </p>

              <div className="space-y-2">
                {formData.documents.map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <FileCheck className="w-4 h-4 text-emerald-600" />
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{doc.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">Category: {doc.type} • Status: Validated</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 rounded">
                      ATTACHED
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: COMMERCIAL BID */}
          {currentStep === 4 && (
            <div className="space-y-4 text-xs sm:text-sm">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Step 4: Financial Proposal & Commercial Bid</h4>

              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Total Lump-Sum Commercial EPC Bid (INR) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={formData.commercialBidInr}
                      onChange={(e) => setFormData({ ...formData, commercialBidInr: Number(e.target.value) })}
                      className="w-full text-sm font-bold font-mono p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <p className="text-xs text-gov-700 dark:text-gov-400 font-bold mt-1">
                    Equivalent: ₹ {(formData.commercialBidInr / 10000000).toFixed(2)} Crores (Tender Estimate: ₹ {(tender.estimatedValueInr / 10000000).toFixed(2)} Cr)
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Proposed Construction Schedule (Months) *
                  </label>
                  <input
                    type="number"
                    value={formData.proposedTimelineMonths}
                    onChange={(e) => setFormData({ ...formData, proposedTimelineMonths: Number(e.target.value) })}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                  <span className="text-[11px] text-slate-500">Government Target: 24 Months</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: INTEGRITY DECLARATIONS */}
          {currentStep === 5 && (
            <div className="space-y-4 text-xs sm:text-sm">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Step 5: Integrity Pact & Statutory Declarations</h4>

              <div className="space-y-3 bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.antiCollusionAccepted}
                    onChange={(e) => setFormData({ ...formData, antiCollusionAccepted: e.target.checked })}
                    className="w-4 h-4 rounded text-gov-600 focus:ring-gov-500"
                  />
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100 block">Anti-Collusion & Independent Price Determination Clause</strong>
                    <span className="text-slate-500 text-xs">We certify that this bid is made without consultation, communication or agreement with any other bidder.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-slate-200 dark:border-slate-800">
                  <input
                    type="checkbox"
                    checked={formData.integrityPactSigned}
                    onChange={(e) => setFormData({ ...formData, integrityPactSigned: e.target.checked })}
                    className="w-4 h-4 rounded text-gov-600 focus:ring-gov-500"
                  />
                  <div>
                    <strong className="text-slate-900 dark:text-slate-100 block">State Public Works Integrity Pact & Quality Guarantee</strong>
                    <span className="text-slate-500 text-xs">We pledge strict adherence to IRC/MoRTH specifications with mandatory 3-year defect liability.</span>
                  </div>
                </label>
              </div>
            </div>
          )}

          {/* STEP 6: REVIEW & SUBMIT */}
          {currentStep === 6 && (
            <div className="space-y-4 text-xs sm:text-sm">
              <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Step 6: Final Review & Cryptographic Submission</h4>

              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500">Tender Code:</span>
                  <strong className="font-mono">{tender.code}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500">Bidding Contractor:</span>
                  <strong>{formData.contractorName}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500">Registration Number:</span>
                  <strong className="font-mono">{formData.contractorRegistrationNo}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500">Total Commercial Bid:</span>
                  <strong className="text-emerald-700 dark:text-emerald-400 font-bold font-mono">
                    ₹ {(formData.commercialBidInr / 10000000).toFixed(2)} Cr
                  </strong>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-slate-500">Proposed Timeline:</span>
                  <strong>{formData.proposedTimelineMonths} Months</strong>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500">Documents Attached:</span>
                  <strong className="text-emerald-600">{formData.documents.length} Verified Files</strong>
                </div>
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 rounded-lg text-amber-900 dark:text-amber-200 text-xs">
                Upon submission, your application will be cryptographically locked and registered in the State Evaluation Committee pipeline.
              </div>
            </div>
          )}

          {/* Modal Navigation Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            {currentStep > 1 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentStep(currentStep - 1)}
                disabled={submittingBid}
              >
                ← Previous
              </Button>
            ) : (
              <div></div>
            )}

            {currentStep < 6 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setCurrentStep(currentStep + 1)}
              >
                Next Step →
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                isLoading={submittingBid}
                onClick={handleSubmitBid}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
                icon={<ShieldCheck className="w-4 h-4" />}
              >
                Sign & Submit Final Bid
              </Button>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
