'use client';

import React from 'react';
import Link from 'next/link';

export default function DepartmentsDirectoryPage() {
  const departments = [
    {
      code: 'TRANSPORT_HIGHWAYS',
      name: 'Roads & Buildings Department',
      description: 'State infrastructure authority overseeing state highways, major district roads, railway overbridges (ROB), and public institutional buildings.',
      keyAreas: ['State Highways', 'Major Arterial Roads', 'Bridges & Overpasses', 'Government Buildings', 'Design & Planning', 'Quality Control'],
      image: '/images/road.jpg',
      officer: 'Superintending Engineer (State Highways)'
    },
    {
      code: 'RAILWAYS',
      name: 'Western Railway Coordination Division',
      description: 'Statutory railway authority responsible for structural safety sanctions, track crossing NOCs, level crossing elimination, and ROB clearance reviews.',
      keyAreas: ['Railway Crossings', 'ROB/RUB NOCs', 'Track Safety Reviews', 'Electrified Siding Approvals'],
      image: '/images/railway.jpg',
      officer: 'Chief Railway Safety Officer (Vadodara Div)'
    },
    {
      code: 'WATER_RESOURCES',
      name: 'Water Resources & Sewerage Board',
      description: 'Authority managing bulk water transmission trunk pipelines, pumping infrastructure, and underground utility shifting clearances.',
      keyAreas: ['Bulk Transmission Mains', 'Feeder Networks', 'Canal Crossings', 'Utility Shifting Protocol'],
      image: '/images/water.jpg',
      officer: 'Chief Engineer (Water Supply & Trunk Lines)'
    },
    {
      code: 'POWER_ENERGY',
      name: 'Power & Energy Grid (GUVNL)',
      description: 'State transmission and electricity distribution corporation managing high-tension corridor clearances and EV fast-charging power hookups.',
      keyAreas: ['66kV / 220kV Line Shifting', 'Grid Substations', 'EV Plazas', 'Highway Streetlighting'],
      image: '/images/bridge.jpg',
      officer: 'Chief Engineer (Transmission Corridors)'
    },
    {
      code: 'TOURISM_SOU',
      name: 'Statue of Unity & Tourism Authority',
      description: 'Sponsoring authority for regional tourist access roads, visitor transit hubs, express connectivity corridors, and public amenities.',
      keyAreas: ['Express Corridor Proposals', 'Visitor Memorial Hubs', 'EV Plazas', 'Traffic Influx Studies'],
      image: '/images/hero-highway.jpg',
      officer: 'Chief Executive Officer (SOU Authority)'
    },
    {
      code: 'EDUCATION_INFRA',
      name: 'Public Education Infrastructure Directorate',
      description: 'Engineering and development directorate overseeing public schools, collegiate campuses, and institutional buildings.',
      keyAreas: ['School Buildings', 'Auditoriums', 'Structural Retrofitting', 'Accessibility Ramps'],
      image: '/images/building.jpg',
      officer: 'Director of Public Works (Education)'
    }
  ];

  return (
    <div className="space-y-8 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#5B6575]">
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <span className="font-semibold text-[#172033] dark:text-slate-200">Department Directory</span>
      </div>

      {/* Header */}
      <div className="space-y-2 border-b border-[#D7DDE5] dark:border-slate-800 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172033] dark:text-slate-100 font-serif">
          State Infrastructure Department Directory
        </h1>
        <p className="text-sm text-[#5B6575] dark:text-slate-400">
          Directory of state departments, clearance wings, functional areas, and active capital projects.
        </p>
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {departments.map((dept) => (
          <div
            key={dept.code}
            className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg overflow-hidden flex flex-col justify-between hover:border-[#1F4E79] transition-all"
          >
            <div>
              <div className="h-40 relative overflow-hidden">
                <img
                  src={dept.image}
                  alt={dept.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-4 text-white">
                  <div className="text-[11px] font-mono text-amber-300 font-bold uppercase">{dept.code}</div>
                  <h2 className="text-base font-bold font-serif">{dept.name}</h2>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <p className="text-xs text-[#5B6575] dark:text-slate-300 leading-relaxed">
                  {dept.description}
                </p>

                <div>
                  <div className="text-[11px] font-bold text-[#172033] dark:text-slate-200 uppercase tracking-wider mb-1.5">
                    Key Functional Areas
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dept.keyAreas.map((area, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded bg-[#F5F7FA] dark:bg-slate-800 text-[#5B6575] dark:text-slate-300 border border-[#D7DDE5] dark:border-slate-700"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-2 text-xs text-[#5B6575]">
                  Nodal Authority: <strong className="text-[#172033] dark:text-slate-200">{dept.officer}</strong>
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#F5F7FA] dark:bg-slate-850 border-t border-[#D7DDE5] dark:border-slate-800 flex items-center justify-between">
              <Link
                href={`/departments/${dept.code}`}
                className="text-xs font-bold text-[#12355B] dark:text-amber-400 hover:underline"
              >
                View Department Profile & Projects →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
