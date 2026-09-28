'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { DepartmentCode, AssetCategory, AssetType } from '@/types';

export default function SubmitInfrastructureRequestPage() {
  const { currentUser, showToast, triggerRefresh } = useApp();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  // Form State: Simple 4 steps
  const [formData, setFormData] = useState({
    // Step 1: What do you need?
    title: 'Statue of Unity Express High-Speed Corridor Link',
    assetType: 'ROAD' as AssetType,
    category: 'TRANSPORT' as AssetCategory,
    purpose: 'Seamless 4-lane high-speed vehicular connectivity between Vadodara Airport and Kevadia SOU Memorial Complex to handle peak tourist throughput.',
    estimatedBudgetCr: 380,
    targetTimelineMonths: 24,

    // Step 2: Where is it?
    corridor: 'Vadodara Outer Ring Road – Dabhoi Junction – Kevadia SOU Hub',
    city: 'Ekta Nagar / Kevadia',
    district: 'Narmada District',
    expectedScope: '28.4 km 4-lane dual carriageway, 1 major railway overpass (ROB), 3 culverts, 2 EV charging plazas.',

    // Step 3: Who is involved?
    departments: {
      roads: true,
      railways: true,
      water: false,
      electricity: true
    },

    // Step 4: Documents & Submit
    documents: [
      { name: 'Feasibility_Study_Report.pdf', size: '6.4 MB' },
      { name: 'Corridor_Alignment_Map.pdf', size: '12.8 MB' }
    ]
  });

  const handleDepartmentToggle = (key: keyof typeof formData.departments) => {
    setFormData({
      ...formData,
      departments: {
        ...formData.departments,
        [key]: !formData.departments[key]
      }
    });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const knownDeps: string[] = [];
      if (formData.departments.railways) knownDeps.push('Western Railway Crossing Overbridge (ROB) Clearance');
      if (formData.departments.water) knownDeps.push('Underground Water Pipeline Utility Shifting');
      if (formData.departments.electricity) knownDeps.push('High-Tension 66kV Electrical Line Elevation');

      const payload = {
        title: formData.title,
        requestingDepartment: 'TOURISM_SOU' as DepartmentCode,
        requestorName: currentUser.name,
        requestorDesignation: currentUser.role.replace(/_/g, ' '),
        contactEmail: currentUser.email,
        contactPhone: '+91 98250 11223',
        category: formData.category,
        assetType: formData.assetType,
        purpose: formData.purpose,
        description: `${formData.title}. ${formData.purpose}`,
        location: {
          corridor: formData.corridor,
          city: `${formData.city}, ${formData.district}`,
          state: 'Gujarat',
          coordinates: [21.8380, 73.7191]
        },
        expectedScope: formData.expectedScope,
        priority: 'HIGH',
        targetTimeline: `${formData.targetTimelineMonths} Months`,
        estimatedBudgetInr: formData.estimatedBudgetCr * 10000000,
        knownDependencies: knownDeps,
        documents: formData.documents.map((d, i) => ({
          id: `doc-${i + 1}`,
          name: d.name,
          size: d.size,
          category: 'PLAN'
        })),
        actor: {
          id: currentUser.id,
          name: currentUser.name,
          role: currentUser.role
        }
      };

      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await res.json();
      if (json.success && json.data) {
        setSubmittedCode(json.data.code);
        showToast('success', 'Request Submitted', `Your request has been registered as ${json.data.code}`);
        triggerRefresh();
      } else {
        showToast('error', 'Submission Failed', json.error || 'Failed to submit request');
      }
    } catch (err: any) {
      showToast('error', 'Error', err.message || 'Error submitting request');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS CONFIRMATION
  if (submittedCode) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-6">
        <div className="bg-white border border-[#D8DEE6] rounded-xl p-8 text-center space-y-6 shadow-sm">
          <div className="w-14 h-14 bg-[#2E7D32]/10 text-[#2E7D32] rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            ✓
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-[#102A43]">
              Request Submitted Successfully
            </h1>
            <p className="text-base text-[#5E6B7A]">
              Your infrastructure request has been submitted and forwarded for review.
            </p>
          </div>

          <div className="p-4 bg-[#F5F7FA] rounded-lg border border-[#D8DEE6] max-w-sm mx-auto">
            <div className="text-xs text-[#5E6B7A] uppercase font-semibold">Reference Number</div>
            <div className="text-2xl font-bold font-mono text-[#17365D] mt-1">
              {submittedCode}
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={`/track?ref=${encodeURIComponent(submittedCode)}`}
              className="w-full sm:w-auto px-6 py-3 rounded bg-[#17365D] text-white font-semibold text-sm hover:bg-[#102A43] transition-colors"
            >
              Track This Request &rarr;
            </Link>
            <Link
              href="/portal/my-work"
              className="w-full sm:w-auto px-6 py-3 rounded border border-[#D8DEE6] text-[#182230] font-semibold text-sm hover:bg-[#F5F7FA] transition-colors"
            >
              Go to My Work
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-6 space-y-8">
      {/* Page Title */}
      <div className="space-y-1">
        <div className="text-xs text-[#5E6B7A]">
          <Link href="/" className="hover:underline">Home</Link> &middot; <Link href="/services" className="hover:underline">Services</Link> &middot; <span>Start a Request</span>
        </div>
        <h1 className="text-3xl font-bold text-[#102A43]">
          Start an Infrastructure Request
        </h1>
        <p className="text-base text-[#5E6B7A]">
          Complete the four simple steps below to register your project request.
        </p>
      </div>

      {/* 4-Step Progress Indicator */}
      <div className="bg-white p-4 rounded-lg border border-[#D8DEE6]">
        <div className="grid grid-cols-4 gap-2 text-center text-xs">
          <div className={`pb-2 border-b-2 font-semibold ${currentStep === 1 ? 'border-[#17365D] text-[#17365D]' : currentStep > 1 ? 'border-[#2E7D32] text-[#2E7D32]' : 'border-transparent text-[#5E6B7A]'}`}>
            1. What do you need?
          </div>
          <div className={`pb-2 border-b-2 font-semibold ${currentStep === 2 ? 'border-[#17365D] text-[#17365D]' : currentStep > 2 ? 'border-[#2E7D32] text-[#2E7D32]' : 'border-transparent text-[#5E6B7A]'}`}>
            2. Where is it?
          </div>
          <div className={`pb-2 border-b-2 font-semibold ${currentStep === 3 ? 'border-[#17365D] text-[#17365D]' : currentStep > 3 ? 'border-[#2E7D32] text-[#2E7D32]' : 'border-transparent text-[#5E6B7A]'}`}>
            3. Who is involved?
          </div>
          <div className={`pb-2 border-b-2 font-semibold ${currentStep === 4 ? 'border-[#17365D] text-[#17365D]' : 'border-transparent text-[#5E6B7A]'}`}>
            4. Documents &amp; Submit
          </div>
        </div>
      </div>

      {/* STEP 1: WHAT DO YOU NEED? */}
      {currentStep === 1 && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-bold text-[#102A43] border-b border-[#D8DEE6] pb-3">
            Step 1: What do you need?
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#182230] mb-1">
                Project Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full text-base p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
                placeholder="e.g. Statue of Unity Express Corridor Link"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#182230] mb-1">
                  Type of Infrastructure
                </label>
                <select
                  value={formData.assetType}
                  onChange={(e) => {
                    const val = e.target.value as AssetType;
                    setFormData({
                      ...formData,
                      assetType: val,
                      category: val === 'ROAD' || val === 'RAILWAY_TRACK' ? 'TRANSPORT' : val === 'WATER_PIPELINE' ? 'UTILITY' : 'ENERGY'
                    });
                  }}
                  className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
                >
                  <option value="ROAD">Road / Highway / Overpass</option>
                  <option value="RAILWAY_TRACK">Railway Line / Track Crossing</option>
                  <option value="WATER_PIPELINE">Water Pipeline / Drainage</option>
                  <option value="EV_CHARGER">Power &amp; Energy Grid</option>
                  <option value="SCHOOL_BUILDING">Public Building / Facility</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#182230] mb-1">
                  Estimated Cost (₹ Crores)
                </label>
                <input
                  type="number"
                  value={formData.estimatedBudgetCr}
                  onChange={(e) => setFormData({ ...formData, estimatedBudgetCr: Number(e.target.value) })}
                  className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] font-mono focus:border-[#17365D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#182230] mb-1">
                Purpose &amp; Description
              </label>
              <textarea
                rows={4}
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none leading-relaxed"
                placeholder="Explain why this infrastructure is needed and what public benefit it provides."
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: WHERE IS IT? */}
      {currentStep === 2 && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-bold text-[#102A43] border-b border-[#D8DEE6] pb-3">
            Step 2: Where is it?
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#182230] mb-1">
                Corridor / Route Alignment
              </label>
              <input
                type="text"
                value={formData.corridor}
                onChange={(e) => setFormData({ ...formData, corridor: e.target.value })}
                className="w-full text-base p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
                placeholder="e.g. Vadodara Outer Ring Road – Dabhoi Junction – Kevadia"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#182230] mb-1">
                  City or Town
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#182230] mb-1">
                  District
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#182230] mb-1">
                Physical Work Scope
              </label>
              <textarea
                rows={3}
                value={formData.expectedScope}
                onChange={(e) => setFormData({ ...formData, expectedScope: e.target.value })}
                className="w-full text-sm p-3 rounded border border-[#D8DEE6] bg-white text-[#182230] focus:border-[#17365D] focus:outline-none leading-relaxed"
                placeholder="e.g. 28.4 km 4-lane road, 1 railway overbridge, 3 culverts."
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: WHO IS INVOLVED? */}
      {currentStep === 3 && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#D8DEE6] pb-3">
            <h2 className="text-xl font-bold text-[#102A43]">
              Step 3: Who is involved?
            </h2>
            <p className="text-sm text-[#5E6B7A] mt-1">
              Select departments whose approval or coordination is needed for this project.
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-4 rounded border border-[#D8DEE6] hover:bg-[#F5F7FA] cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.departments.roads}
                  onChange={() => handleDepartmentToggle('roads')}
                  className="w-4 h-4 text-[#17365D]"
                />
                <div>
                  <div className="text-sm font-bold text-[#182230]">Roads &amp; Buildings Department</div>
                  <div className="text-xs text-[#5E6B7A]">Primary executing department for civil road and bridge construction.</div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#17365D]/10 text-[#17365D]">Executing</span>
            </label>

            <label className="flex items-center justify-between p-4 rounded border border-[#D8DEE6] hover:bg-[#F5F7FA] cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.departments.railways}
                  onChange={() => handleDepartmentToggle('railways')}
                  className="w-4 h-4 text-[#17365D]"
                />
                <div>
                  <div className="text-sm font-bold text-[#182230]">Western Railway</div>
                  <div className="text-xs text-[#5E6B7A]">Clearance required for railway overpasses (ROB) or crossing track safety.</div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">Crossing Clearance</span>
            </label>

            <label className="flex items-center justify-between p-4 rounded border border-[#D8DEE6] hover:bg-[#F5F7FA] cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.departments.electricity}
                  onChange={() => handleDepartmentToggle('electricity')}
                  className="w-4 h-4 text-[#17365D]"
                />
                <div>
                  <div className="text-sm font-bold text-[#182230]">Electricity Department (GUVNL)</div>
                  <div className="text-xs text-[#5E6B7A]">Utility shifting for high-voltage power lines and grid connectivity.</div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#5E6B7A]">Utility Shifting</span>
            </label>

            <label className="flex items-center justify-between p-4 rounded border border-[#D8DEE6] hover:bg-[#F5F7FA] cursor-pointer">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={formData.departments.water}
                  onChange={() => handleDepartmentToggle('water')}
                  className="w-4 h-4 text-[#17365D]"
                />
                <div>
                  <div className="text-sm font-bold text-[#182230]">Water Resources Department</div>
                  <div className="text-xs text-[#5E6B7A]">Coordination for underground water trunk lines or canal crossings.</div>
                </div>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-[#5E6B7A]">Pipeline Shifting</span>
            </label>
          </div>
        </div>
      )}

      {/* STEP 4: DOCUMENTS & SUBMIT */}
      {currentStep === 4 && (
        <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-6">
          <div className="border-b border-[#D8DEE6] pb-3">
            <h2 className="text-xl font-bold text-[#102A43]">
              Step 4: Documents &amp; Submit
            </h2>
            <p className="text-sm text-[#5E6B7A] mt-1">
              Review attached documents and submit your infrastructure request.
            </p>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-semibold text-[#182230]">Attached Documents:</div>
            {formData.documents.map((doc, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded bg-[#F5F7FA] border border-[#D8DEE6] text-sm">
                <div>
                  <span className="font-semibold text-[#182230]">{doc.name}</span>
                  <span className="text-xs text-[#5E6B7A] ml-2">({doc.size})</span>
                </div>
                <span className="text-xs font-semibold text-[#2E7D32]">Attached</span>
              </div>
            ))}
          </div>

          {/* Proposal Summary Card */}
          <div className="p-4 rounded-lg bg-[#F5F7FA] border border-[#D8DEE6] space-y-2 text-sm">
            <div className="font-bold text-[#102A43]">Request Summary</div>
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-[#5E6B7A]">Project:</span>
              <span className="font-semibold text-[#182230]">{formData.title}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-[#5E6B7A]">Estimated Cost:</span>
              <span className="font-semibold text-[#182230]">₹ {formData.estimatedBudgetCr} Crores</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-[#5E6B7A]">Location:</span>
              <span className="font-semibold text-[#182230]">{formData.corridor}</span>
            </div>
          </div>
        </div>
      )}

      {/* Button Controls */}
      <div className="flex items-center justify-between pt-2">
        {currentStep > 1 ? (
          <button
            type="button"
            onClick={() => setCurrentStep(currentStep - 1)}
            className="px-5 py-2.5 rounded border border-[#D8DEE6] text-sm font-semibold text-[#182230] hover:bg-[#F5F7FA] transition-colors"
          >
            &larr; Back
          </button>
        ) : (
          <div></div>
        )}

        {currentStep < 4 ? (
          <button
            type="button"
            onClick={() => setCurrentStep(currentStep + 1)}
            className="px-6 py-2.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] text-sm font-semibold transition-colors"
          >
            Continue &rarr;
          </button>
        ) : (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit}
            className="px-8 py-3 rounded bg-[#2E7D32] text-white hover:bg-[#256629] text-base font-bold transition-colors shadow-sm"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </button>
        )}
      </div>
    </div>
  );
}
