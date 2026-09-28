'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Project, Tender } from '@/types';
import { useApp } from '@/context/AppContext';

export default function PublicHomePage() {
  const { refreshKey } = useApp();
  const [projects, setProjects] = useState<Project[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/projects').then(r => r.json()),
      fetch('/api/tenders').then(r => r.json())
    ]).then(([prjRes, tndRes]) => {
      if (prjRes.success && prjRes.data) setProjects(prjRes.data.slice(0, 5));
      if (tndRes.success && tndRes.data) setTenders(tndRes.data.slice(0, 5));
    }).catch(() => {});
  }, [refreshKey]);

  // Clean human-friendly stage display (Zero "Lifecycle" jargon)
  const getStageDisplay = (stage: string) => {
    switch (stage) {
      case 'INTAKE_REQUEST': return 'Request Submitted';
      case 'CONCEPT_SANCTION': return 'Department Review';
      case 'TECHNICAL_SURVEY': return 'Technical Assessment';
      case 'APPROVALS_DEPENDENCIES': return 'Required Clearances';
      case 'PROCUREMENT_TENDER': return 'Tendering';
      case 'EXECUTION_CONSTRUCTION': return 'Construction';
      case 'SURVEILLANCE_INSPECTION': return 'Inspection';
      case 'OPERATIONAL_MAINTENANCE': return 'Operational';
      case 'DECOMMISSION_RENEWAL': return 'Renewal';
      default: return stage.replace(/_/g, ' ');
    }
  };

  const sectors = [
    {
      title: 'Roads & Highways',
      desc: 'Access-controlled express corridors, state highways, and regional bypasses.',
      image: '/images/road.jpg',
      link: '/departments/TRANSPORT_HIGHWAYS'
    },
    {
      title: 'Bridges & Overpasses',
      desc: 'Railway overbridges (ROB), river crossings, and elevated flyovers.',
      image: '/images/bridge.jpg',
      link: '/departments/RAILWAYS'
    },
    {
      title: 'Water & Drainage',
      desc: 'Bulk water transmission mains, distribution feeders, and canal crossings.',
      image: '/images/water.jpg',
      link: '/departments/WATER_RESOURCES'
    },
    {
      title: 'Power Grid',
      desc: 'High-tension 66kV transmission line clearance, substations, and utility shifting.',
      image: '/images/railway.jpg',
      link: '/departments/POWER_ENERGY'
    },
    {
      title: 'Public Buildings',
      desc: 'Administrative complexes, district secretariats, and institutional facilities.',
      image: '/images/building.jpg',
      link: '/departments/EDUCATION_INFRA'
    },
    {
      title: 'Tourism Corridors',
      desc: 'Multi-lane connectivity arterial links serving national monuments and memorial hubs.',
      image: '/images/hero-highway.jpg',
      link: '/departments/TOURISM_SOU'
    }
  ];

  return (
    <div className="space-y-16 py-6 max-w-[1440px] mx-auto px-6 lg:px-10">
      {/* ========================================================
          1. HERO (SPLIT LAYOUT: Text & CTAs Left, Large Photo Right)
          ======================================================== */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Side: Plain institutional copy & 2 primary CTAs */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-block px-3 py-1 bg-[#17365D]/10 text-[#17365D] font-semibold text-xs tracking-wider uppercase rounded">
            Inter-Departmental Infrastructure Coordination
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#102A43] tracking-tight leading-[1.15]">
            Infrastructure Project &amp; Coordination
          </h1>

          <p className="text-lg sm:text-xl text-[#5E6B7A] leading-relaxed max-w-xl">
            Plan, request and track infrastructure projects across departments.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              href="/services/request"
              className="px-6 py-3.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-bold text-base shadow-sm transition-colors text-center"
            >
              Start a Request
            </Link>

            <Link
              href="/track"
              className="px-6 py-3.5 rounded border-2 border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] font-bold text-base transition-colors text-center"
            >
              Track Application
            </Link>
          </div>
        </div>

        {/* Right Side: Large authentic Gujarat infrastructure photograph */}
        <div className="lg:col-span-6">
          <div className="rounded-xl overflow-hidden border border-[#D8DEE6] shadow-md bg-white">
            <img
              src="/images/hero-highway.jpg"
              alt="Highway and bridge infrastructure in Gujarat"
              className="w-full h-[360px] sm:h-[420px] object-cover"
            />
            <div className="px-5 py-3 bg-white border-t border-[#D8DEE6] flex items-center justify-between text-xs text-[#5E6B7A]">
              <span>Gujarat State Highway &amp; Overpass Network</span>
              <span className="font-medium text-[#17365D]">Multi-Agency Coordinated Project</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. FOUR SIMPLE SERVICES (Clean & Direct)
          ======================================================== */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43]">
            Services
          </h2>
          <p className="text-[#5E6B7A] text-base mt-1">
            Access direct public infrastructure services and track existing proposals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Service 1: Submit a Request */}
          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#102A43]">
                SUBMIT A REQUEST
              </h3>
              <p className="text-sm text-[#5E6B7A] leading-relaxed">
                Start a new infrastructure project request across state and local authorities.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/services/request"
                className="inline-block w-full text-center px-4 py-2.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] text-sm font-semibold transition-colors"
              >
                Start Request
              </Link>
            </div>
          </div>

          {/* Service 2: Track a Request */}
          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#102A43]">
                TRACK A REQUEST
              </h3>
              <p className="text-sm text-[#5E6B7A] leading-relaxed">
                Check the status of an existing request, review clearances, and timeline.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/track"
                className="inline-block w-full text-center px-4 py-2.5 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] text-sm font-semibold transition-colors"
              >
                Track Status
              </Link>
            </div>
          </div>

          {/* Service 3: Find a Tender */}
          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#102A43]">
                FIND A TENDER
              </h3>
              <p className="text-sm text-[#5E6B7A] leading-relaxed">
                View current tenders, technical work scope, and procurement opportunities.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/tenders"
                className="inline-block w-full text-center px-4 py-2.5 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] text-sm font-semibold transition-colors"
              >
                View Tenders
              </Link>
            </div>
          </div>

          {/* Service 4: Browse Departments */}
          <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 flex flex-col justify-between hover:border-[#17365D] transition-colors shadow-xs">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#102A43]">
                BROWSE DEPARTMENTS
              </h3>
              <p className="text-sm text-[#5E6B7A] leading-relaxed">
                Find infrastructure departments, clearance authorities, and contact details.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/departments"
                className="inline-block w-full text-center px-4 py-2.5 rounded border border-[#17365D] text-[#17365D] hover:bg-[#F5F7FA] text-sm font-semibold transition-colors"
              >
                Browse Departments
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          3. INFRASTRUCTURE SECTORS (Visual Photographic Grid)
          ======================================================== */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102A43]">
              Infrastructure Sectors
            </h2>
            <p className="text-[#5E6B7A] text-base mt-1">
              Coordinated asset categories across public departments.
            </p>
          </div>
          <Link href="/departments" className="text-sm font-semibold text-[#17365D] hover:underline">
            View All Departments &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {sectors.map((sec, idx) => (
            <Link
              key={idx}
              href={sec.link}
              className="bg-white border border-[#D8DEE6] rounded-lg overflow-hidden group hover:border-[#17365D] transition-colors shadow-xs"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={sec.image}
                  alt={sec.title}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                />
              </div>
              <div className="p-5 space-y-2">
                <h3 className="text-lg font-bold text-[#102A43] group-hover:text-[#17365D]">
                  {sec.title}
                </h3>
                <p className="text-sm text-[#5E6B7A] leading-relaxed">
                  {sec.desc}
                </p>
                <div className="text-xs font-semibold text-[#17365D] pt-2">
                  View Sector Details &rarr;
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ========================================================
          4. FEATURED PROJECTS & NOTICES / TENDERS
          ======================================================== */}
      <div className="space-y-12">
        {/* Featured Projects Table */}
        <section className="bg-white border border-[#D8DEE6] rounded-lg p-6 lg:p-8 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#D8DEE6]">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#102A43]">
                Featured Projects
              </h2>
              <p className="text-sm text-[#5E6B7A] mt-0.5">
                Current public infrastructure projects and active progress steps.
              </p>
            </div>
            <Link href="/projects" className="text-sm font-semibold text-[#17365D] hover:underline">
              View All Projects &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F5F7FA] text-[#182230] font-semibold border-b border-[#D8DEE6]">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Project Name</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Current Step</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8DEE6]">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F5F7FA] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#182230]">
                      {p.code}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#102A43]">
                      <Link href={`/projects/${p.id}`} className="hover:text-[#17365D] hover:underline">
                        {p.name}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-[#5E6B7A]">
                      {p.ownerDepartmentName}
                    </td>
                    <td className="py-3 px-4 text-[#5E6B7A]">
                      {p.location?.corridor || 'State Corridor'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2.5 py-1 rounded text-xs font-semibold bg-[#17365D]/10 text-[#17365D]">
                        {getStageDisplay(p.lifecycleStage)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/projects/${p.id}`} className="font-semibold text-[#17365D] hover:underline">
                        View &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Notices & Tenders Table */}
        <section className="bg-white border border-[#D8DEE6] rounded-lg p-6 lg:p-8 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#D8DEE6]">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#102A43]">
                Notices &amp; Tenders
              </h2>
              <p className="text-sm text-[#5E6B7A] mt-0.5">
                Current procurement opportunities and bidding schedules.
              </p>
            </div>
            <Link href="/tenders" className="text-sm font-semibold text-[#17365D] hover:underline">
              View All Tenders &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#F5F7FA] text-[#182230] font-semibold border-b border-[#D8DEE6]">
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Title &amp; Scope</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Est. Value</th>
                  <th className="py-3 px-4">Deadline</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8DEE6]">
                {tenders.map((t) => (
                  <tr key={t.id} className="hover:bg-[#F5F7FA] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#182230]">
                      {t.code}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#102A43]">
                      <Link href={`/tenders/${t.id}`} className="hover:text-[#17365D] hover:underline">
                        {t.title}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-[#5E6B7A]">
                      {t.departmentName}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#102A43]">
                      ₹ {(t.estimatedValueInr / 10000000).toFixed(2)} Cr
                    </td>
                    <td className="py-3 px-4 text-[#B42318] font-semibold">
                      {t.submissionDeadline}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Link href={`/tenders/${t.id}`} className="font-semibold text-[#17365D] hover:underline">
                        View Tender &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
