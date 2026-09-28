'use client';

import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-6 space-y-8">
      {/* Breadcrumb */}
      <div className="text-xs text-[#5E6B7A]">
        <Link href="/" className="hover:underline">Home</Link> &middot; <span>About Platform</span>
      </div>

      {/* Header */}
      <div className="space-y-2 border-b border-[#D8DEE6] pb-4">
        <h1 className="text-3xl font-bold text-[#102A43]">
          About PRAVI Research Platform
        </h1>
        <p className="text-base text-[#5E6B7A] leading-relaxed">
          Infrastructure Project &amp; Coordination Platform — designed to coordinate multi-agency capital works, human-in-the-loop statutory clearances, and transparent public tracking.
        </p>
      </div>

      {/* Core Architectural Pillars */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#102A43]">
          Core Operating Principles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 space-y-2 shadow-xs">
            <h3 className="text-base font-bold text-[#17365D]">
              1. Inter-Departmental Coordination
            </h3>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              Eliminates infrastructure bottlenecks by identifying cross-agency dependencies (such as Western Railway overpass clearances, water pipeline relocations, and power line elevations) at project inception.
            </p>
          </div>

          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 space-y-2 shadow-xs">
            <h3 className="text-base font-bold text-[#17365D]">
              2. Human-in-the-Loop Accountability
            </h3>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              No critical approval or risk clearance is automated without verifiable human sign-off. Superintending engineers and railway safety officers evaluate technical drawings with recorded provenance.
            </p>
          </div>

          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 space-y-2 shadow-xs">
            <h3 className="text-base font-bold text-[#17365D]">
              3. Automatic Progress Progression
            </h3>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              Projects advance through stages only when mandatory human actions are completed and system conditions are validated. Eliminates manual stage dragging and enforces compliance.
            </p>
          </div>

          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 space-y-2 shadow-xs">
            <h3 className="text-base font-bold text-[#17365D]">
              4. Open Access &amp; Tracking
            </h3>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              Public tracking enables departments and citizens to look up the exact progress stage, active clearances, and next steps using a single reference number.
            </p>
          </div>
        </div>
      </section>

      {/* Platform Note */}
      <section className="bg-white border border-[#D8DEE6] rounded-lg p-6 space-y-3 shadow-xs">
        <h2 className="text-lg font-bold text-[#102A43]">
          Platform Architecture &middot; Prototype
        </h2>
        <p className="text-sm text-[#5E6B7A] leading-relaxed">
          Developed by PRAVI Research as an institutional prototype demonstrating how public infrastructure portals can combine clear public services with role-tailored operational workflows.
        </p>
      </section>
    </div>
  );
}
