'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { Project, Tender, DepartmentCode } from '@/types';
import { useApp } from '@/context/AppContext';
import { StatusBadge } from '@/components/common/Badge';

export default function DepartmentLandingPage({ params }: { params: Promise<{ dept: string }> }) {
  const resolvedParams = use(params);
  const { dept } = resolvedParams;
  const { refreshKey } = useApp();

  const [projects, setProjects] = useState<Project[]>([]);
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(true);

  const deptKey = dept.toUpperCase().replace('-', '_');

  const deptProfiles: Record<string, {
    name: string;
    title: string;
    intro: string;
    image: string;
    keyAreas: string[];
    nodalOfficer: string;
    address: string;
    contact: string;
  }> = {
    TRANSPORT_HIGHWAYS: {
      name: 'Roads & Buildings Department',
      title: 'State Highways, Major Overpasses & Public Works Infrastructure',
      intro: 'The Roads & Buildings Department is the primary executing agency of the state government responsible for the planning, design, construction, and maintenance of State Highways, Major District Roads, Railway Overpasses (ROB), River Bridges, and Capital Administrative Complexes.',
      image: '/images/road.jpg',
      keyAreas: ['State Highway Planning & Widening', 'Grade Separator Overbridges (ROB)', 'Bituminous & Concrete Pavement Quality', 'Government Secretariat Buildings', 'Traffic Density Surveillance', 'Public Works EPC Procurement'],
      nodalOfficer: 'Superintending Engineer (State Highways Division I)',
      address: 'Nirman Bhavan, Sector 10A, Gandhinagar - 382010',
      contact: 'Phone: +91 (079) 2325-1801 • Email: se-highways@rnb-gujarat.gov.in'
    },
    RAILWAYS: {
      name: 'Western Railway Coordination Division',
      title: 'Statutory Railway Clearances, Safety Sanctions & ROB Overpasses',
      intro: 'Western Railway Coordination Division oversees statutory safety reviews, General Arrangement Drawings (GAD) clearances, and structural sanctions for highway overpasses intersecting active electrified rail lines.',
      image: '/images/railway.jpg',
      keyAreas: ['ROB / RUB Crossing NOCs', 'Track Geometry & Vertical Clearance', 'Electrified Siding Approvals', 'RDSO Structural Compliance'],
      nodalOfficer: 'Chief Railway Safety Officer (Vadodara Division)',
      address: 'Divisional Railway Manager Office, Pratapnagar, Vadodara - 390004',
      contact: 'Phone: +91 (0265) 264-2110 • Email: crso@westernrailway.gov.in'
    },
    WATER_RESOURCES: {
      name: 'Water Resources & Sewerage Board',
      title: 'Bulk Potable Water Trunk Lines & Drainage Relocation',
      intro: 'Responsible for bulk raw and treated water transmission trunk pipelines, pumping stations, and underground utility shifting coordination for highway corridors.',
      image: '/images/water.jpg',
      keyAreas: ['Bulk Water Feeder Mains', 'Underground Utility Shifting', 'Canal Crossings & Culverts', 'Pumping Substations'],
      nodalOfficer: 'Chief Engineer (Bulk Transmission Wing)',
      address: 'Jal Seva Bhavan, Sector 10A, Gandhinagar - 382010',
      contact: 'Phone: +91 (079) 2325-2400 • Email: ce-water@waterboard.gov.in'
    },
    POWER_ENERGY: {
      name: 'Power & Energy Grid (GUVNL)',
      title: 'High-Tension Transmission Relocation & EV Infrastructure',
      intro: 'State electricity grid corporation managing high-tension 66kV transmission line elevations, sub-station tie-ins, and fast-charging clean mobility hubs.',
      image: '/images/bridge.jpg',
      keyAreas: ['66kV Transmission Shifting', 'EV Charging Plazas', 'Corridor Substation Feeds', 'Streetlighting Power Grid'],
      nodalOfficer: 'Superintending Engineer (Transmission Corridors)',
      address: 'Sardar Patel Vidyut Bhavan, Race Course, Vadodara - 390007',
      contact: 'Phone: +91 (0265) 231-0500 • Email: se-trans@guvnl.gov.in'
    },
    TOURISM_SOU: {
      name: 'Statue of Unity & Tourism Authority',
      title: 'Regional Tourism Access Corridors & Visitor Hubs',
      intro: 'Sponsoring authority for regional tourist access roads, visitor transit hubs, express connectivity corridors, and public amenities.',
      image: '/images/hero-highway.jpg',
      keyAreas: ['Express Corridor Proposals', 'Visitor Memorial Hubs', 'EV Plazas', 'Traffic Influx Studies'],
      nodalOfficer: 'Chief Executive Officer (SOU Authority)',
      address: 'Statue of Unity Administrative Complex, Kevadia / Ekta Nagar - 393151',
      contact: 'Phone: +91 (02640) 235-900 • Email: ceo@sou-tourism.gov.in'
    }
  };

  const profile = deptProfiles[deptKey] || deptProfiles['TRANSPORT_HIGHWAYS'];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/projects').then(r => r.json()),
      fetch('/api/tenders').then(r => r.json())
    ]).then(([prjRes, tndRes]) => {
      if (prjRes.success && prjRes.data) {
        setProjects(prjRes.data.filter((p: any) => p.ownerDepartment === deptKey || deptKey === 'TRANSPORT_HIGHWAYS'));
      }
      if (tndRes.success && tndRes.data) {
        setTenders(tndRes.data.filter((t: any) => t.department === deptKey || deptKey === 'TRANSPORT_HIGHWAYS'));
      }
    }).finally(() => setLoading(false));
  }, [deptKey, refreshKey]);

  return (
    <div className="space-y-10 pb-12">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs text-[#5B6575]">
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <Link href="/departments" className="hover:underline">Departments</Link>
        <span>/</span>
        <span className="font-semibold text-[#172033] dark:text-slate-200">{profile.name}</span>
      </div>

      {/* Hero Header with Authentic Photography */}
      <div className="relative rounded-lg overflow-hidden border border-[#D7DDE5] dark:border-slate-800 bg-[#0F2942] min-h-[300px] flex items-center">
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-luminosity"
          style={{ backgroundImage: `url('${profile.image}')` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2942] via-[#0F2942]/90 to-transparent" />

        <div className="relative max-w-3xl p-6 sm:p-10 text-white space-y-3">
          <div className="text-amber-400 font-mono text-xs font-bold uppercase tracking-wider">
            {deptKey.replace(/_/g, ' ')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-bold leading-tight">
            {profile.name}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 font-sans leading-relaxed">
            {profile.title}
          </p>
        </div>
      </div>

      {/* Department Introduction & Key Functional Areas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#172033] dark:text-slate-100 font-bold">
              Department Mandate & Overview
            </h2>
            <p className="text-xs sm:text-sm text-[#5B6575] dark:text-slate-300 leading-relaxed">
              {profile.intro}
            </p>
          </div>

          {/* Key Functional Areas */}
          <div className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg p-6 space-y-3">
            <h2 className="text-base font-bold text-[#172033] dark:text-slate-100 font-bold">
              Key Functional Areas & Responsibilities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {profile.keyAreas.map((area, idx) => (
                <div key={idx} className="p-3 bg-[#F5F7FA] dark:bg-slate-800 rounded border border-[#D7DDE5] dark:border-slate-700 text-xs text-[#172033] dark:text-slate-200 font-medium">
                  • {area}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Nodal Officer & Contact Box */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#172033] dark:text-slate-100 font-bold">
              Nodal Clearance Authority
            </h3>
            <div className="space-y-2 text-xs text-[#5B6575] dark:text-slate-400">
              <p><strong>Designation:</strong> {profile.nodalOfficer}</p>
              <p><strong>Address:</strong> {profile.address}</p>
              <p className="pt-2 border-t border-[#D7DDE5] dark:border-slate-800">{profile.contact}</p>
            </div>
          </div>

          {/* Related Services */}
          <div className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg p-6 space-y-3">
            <h3 className="text-sm font-bold text-[#172033] dark:text-slate-100 font-bold">
              Related Services
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/services/request" className="text-[#1F4E79] dark:text-amber-400 font-semibold hover:underline">
                  Submit Infrastructure Proposal →
                </Link>
              </li>
              <li>
                <Link href="/track" className="text-[#1F4E79] dark:text-amber-400 font-semibold hover:underline">
                  Track Application & Approvals →
                </Link>
              </li>
              <li>
                <Link href="/tenders" className="text-[#1F4E79] dark:text-amber-400 font-semibold hover:underline">
                  View Active Tenders →
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Current Projects Table */}
      <section className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#D7DDE5] dark:border-slate-800">
          <h2 className="text-base font-bold text-[#172033] dark:text-slate-100 font-bold">
            Current Capital Projects ({projects.length})
          </h2>
          <Link href="/projects" className="text-xs font-semibold text-[#1F4E79] dark:text-amber-400 hover:underline">
            All State Projects →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F5F7FA] dark:bg-slate-800 text-[#172033] dark:text-slate-200 font-semibold border-b border-[#D7DDE5] dark:border-slate-700">
                <th className="py-2.5 px-3">Project ID</th>
                <th className="py-2.5 px-3">Project Name</th>
                <th className="py-2.5 px-3">Corridor Location</th>
                <th className="py-2.5 px-3">Stage</th>
                <th className="py-2.5 px-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7DDE5] dark:divide-slate-800">
              {projects.map((p) => (
                <tr key={p.id} className="hover:bg-[#F5F7FA] dark:hover:bg-slate-800/50">
                  <td className="py-2.5 px-3 font-mono font-bold text-[#172033] dark:text-slate-200">
                    {p.code}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-[#172033] dark:text-slate-100">
                    <Link href={`/projects/${p.id}`} className="hover:text-[#1F4E79] hover:underline">
                      {p.name}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 text-[#5B6575] dark:text-slate-400">
                    {p.location?.corridor || 'State Corridor'}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={p.lifecycleStage} size="sm" />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <Link href={`/projects/${p.id}`} className="font-semibold text-[#1F4E79] dark:text-amber-400 hover:underline">
                      View 360 →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Notices & Tenders Table */}
      <section className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#D7DDE5] dark:border-slate-800">
          <h2 className="text-base font-bold text-[#172033] dark:text-slate-100 font-bold">
            Notices & Tenders ({tenders.length})
          </h2>
          <Link href="/tenders" className="text-xs font-semibold text-[#1F4E79] dark:text-amber-400 hover:underline">
            All Tenders →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F5F7FA] dark:bg-slate-800 text-[#172033] dark:text-slate-200 font-semibold border-b border-[#D7DDE5] dark:border-slate-700">
                <th className="py-2.5 px-3">Tender Code</th>
                <th className="py-2.5 px-3">Title & Scope</th>
                <th className="py-2.5 px-3">Est. Value (₹ Cr)</th>
                <th className="py-2.5 px-3">Deadline</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D7DDE5] dark:divide-slate-800">
              {tenders.map((t) => (
                <tr key={t.id} className="hover:bg-[#F5F7FA] dark:hover:bg-slate-800/50">
                  <td className="py-2.5 px-3 font-mono font-bold text-[#172033] dark:text-slate-200">
                    {t.code}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-[#172033] dark:text-slate-100 max-w-sm">
                    <Link href={`/tenders/${t.id}`} className="hover:text-[#1F4E79] hover:underline">
                      {t.title}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-[#172033] dark:text-slate-100">
                    ₹ {(t.estimatedValueInr / 10000000).toFixed(2)} Cr
                  </td>
                  <td className="py-2.5 px-3 text-[#B42318] font-bold">
                    {t.submissionDeadline}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <Link href={`/tenders/${t.id}`} className="font-semibold text-[#1F4E79] dark:text-amber-400 hover:underline">
                      View Tender →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
