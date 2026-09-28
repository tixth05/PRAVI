'use client';

import React from 'react';
import Link from 'next/link';

export default function DocumentsPage() {
  const documents = [
    {
      code: 'SOP-2026-WR-01',
      title: 'Standard Operating Procedure for Railway Overpass (ROB) Clearance NOCs',
      dept: 'Western Railway Coordination Division',
      date: '15 Jan 2026',
      size: '2.4 MB',
      type: 'PDF'
    },
    {
      code: 'IRC-SP-84-2024',
      title: 'Manual of Specifications & Standards for Four-Laning of Highways',
      dept: 'Indian Roads Congress (IRC) / R&B Wing',
      date: '10 Nov 2024',
      size: '8.1 MB',
      type: 'PDF'
    },
    {
      code: 'GR-2025-PWD-88',
      title: 'Government Resolution on Underground Water & Utility Relocation Protocol',
      dept: 'Water Resources & R&B Joint Committee',
      date: '04 Aug 2025',
      size: '1.2 MB',
      type: 'PDF'
    },
    {
      code: 'EPC-TND-GUIDE-2026',
      title: 'Standard EPC Bidding Guidelines for National Highway & Expressway Works',
      dept: 'Roads & Buildings Procurement Cell',
      date: '02 Feb 2026',
      size: '4.7 MB',
      type: 'PDF'
    },
    {
      code: 'QA-SURV-MANUAL-04',
      title: 'Field Quality Surveillance & Bituminous Compaction Testing Protocol',
      dept: 'Quality Control & Inspection Directorate',
      date: '22 Mar 2026',
      size: '3.6 MB',
      type: 'PDF'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#5B6575]">
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <span className="font-semibold text-[#172033] dark:text-slate-200">Documents & Resolutions</span>
      </div>

      {/* Header */}
      <div className="space-y-1 border-b border-[#D7DDE5] dark:border-slate-800 pb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#172033] dark:text-slate-100 font-serif">
          Statutory Documents, Specifications & Policy Guidelines
        </h1>
        <p className="text-sm text-[#5B6575] dark:text-slate-400">
          Official engineering standards, clearance SOPs, and departmental resolutions.
        </p>
      </div>

      {/* Documents Table */}
      <div className="bg-white dark:bg-slate-900 border border-[#D7DDE5] dark:border-slate-800 rounded-lg overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#F5F7FA] dark:bg-slate-800 text-[#172033] dark:text-slate-200 font-semibold border-b border-[#D7DDE5] dark:border-slate-700">
              <th className="py-3 px-4">Document Ref</th>
              <th className="py-3 px-4">Title & Description</th>
              <th className="py-3 px-4">Issuing Wing</th>
              <th className="py-3 px-4">Published</th>
              <th className="py-3 px-4 text-right">Download</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#D7DDE5] dark:divide-slate-800">
            {documents.map((doc, idx) => (
              <tr key={idx} className="hover:bg-[#F5F7FA] dark:hover:bg-slate-800/50">
                <td className="py-3 px-4 font-mono font-bold text-[#172033] dark:text-slate-200">
                  {doc.code}
                </td>
                <td className="py-3 px-4 font-medium text-[#172033] dark:text-slate-100 max-w-sm">
                  {doc.title}
                </td>
                <td className="py-3 px-4 text-[#5B6575] dark:text-slate-400">
                  {doc.dept}
                </td>
                <td className="py-3 px-4 text-[#5B6575] dark:text-slate-400">
                  {doc.date}
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="font-semibold text-[#1F4E79] dark:text-amber-400 hover:underline cursor-pointer">
                    Download {doc.type} ({doc.size})
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
