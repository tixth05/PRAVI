'use client';

import React from 'react';
import Link from 'next/link';

export default function ServicesPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-6 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="text-xs text-[#5E6B7A]">
          <Link href="/" className="hover:underline">Home</Link> &middot; <span>Services</span>
        </div>
        <h1 className="text-3xl font-bold text-[#102A43]">
          Infrastructure Services
        </h1>
        <p className="text-base text-[#5E6B7A]">
          Direct public services for infrastructure proposals, application tracking, tenders, and departments.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Service 1: Submit a Request */}
        <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#102A43]">
              SUBMIT A REQUEST
            </h2>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              Start a new infrastructure project request across state and local authorities.
            </p>
          </div>
          <div className="pt-6">
            <Link
              href="/services/request"
              className="inline-block w-full text-center px-4 py-2.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] text-sm font-semibold transition-colors"
            >
              Start Request &rarr;
            </Link>
          </div>
        </div>

        {/* Service 2: Track a Request */}
        <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#102A43]">
              TRACK A REQUEST
            </h2>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              Check the status of an existing request, review clearances, and timeline.
            </p>
          </div>
          <div className="pt-6">
            <Link
              href="/track"
              className="inline-block w-full text-center px-4 py-2.5 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] text-sm font-semibold transition-colors"
            >
              Track Status &rarr;
            </Link>
          </div>
        </div>

        {/* Service 3: Find a Tender */}
        <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#102A43]">
              FIND A TENDER
            </h2>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              View current tenders, technical work scope, and procurement opportunities.
            </p>
          </div>
          <div className="pt-6">
            <Link
              href="/tenders"
              className="inline-block w-full text-center px-4 py-2.5 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] text-sm font-semibold transition-colors"
            >
              View Tenders &rarr;
            </Link>
          </div>
        </div>

        {/* Service 4: Browse Departments */}
        <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-[#102A43]">
              BROWSE DEPARTMENTS
            </h2>
            <p className="text-sm text-[#5E6B7A] leading-relaxed">
              Find infrastructure departments, clearance authorities, and contact details.
            </p>
          </div>
          <div className="pt-6">
            <Link
              href="/departments"
              className="inline-block w-full text-center px-4 py-2.5 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] text-sm font-semibold transition-colors"
            >
              Browse Departments &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
