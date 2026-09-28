'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tender } from '@/types';
import { useApp } from '@/context/AppContext';

export default function TendersPage() {
  const { refreshKey } = useApp();
  const pathname = usePathname();
  const isPortalRoute = pathname?.startsWith('/portal');
  const [tenders, setTenders] = useState<Tender[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const getTenderLink = (id: string) => isPortalRoute ? `/portal/tenders/${id}` : `/tenders/${id}`;

  useEffect(() => {
    fetch('/api/tenders')
      .then(res => res.json())
      .then(json => {
        if (json.success) setTenders(json.data);
      })
      .finally(() => setLoading(false));
  }, [refreshKey]);

  const filteredTenders = tenders.filter(t => {
    return selectedStatus === 'ALL' || t.status === selectedStatus;
  });

  return (
    <div className="max-w-[1440px] mx-auto py-8 px-6 lg:px-10 space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <div className="text-xs text-[#5E6B7A]">
          {isPortalRoute ? (
            <>
              <Link href="/portal/my-work" className="hover:underline">Operations Workspace</Link> &middot; <span>Tenders Desk</span>
            </>
          ) : (
            <>
              <Link href="/" className="hover:underline">Home</Link> &middot; <span>Tenders</span>
            </>
          )}
        </div>
        <h1 className="text-3xl font-bold text-[#102A43]">
          Tenders &amp; Procurement
        </h1>
        <p className="text-base text-[#5E6B7A]">
          Current EPC procurement notices, technical specifications, and contractor bidding schedules.
        </p>
      </div>

      {/* Filter Status Pills */}
      <div className="bg-white p-4 rounded-lg border border-[#D8DEE6] flex items-center gap-2 overflow-x-auto shadow-xs text-xs">
        <span className="font-semibold text-[#5E6B7A] shrink-0">Status:</span>
        {['ALL', 'APPLICATIONS_OPEN', 'OPEN', 'EVALUATION', 'AWARDED'].map(s => (
          <button
            key={s}
            onClick={() => setSelectedStatus(s)}
            className={`px-3 py-1.5 rounded font-semibold transition-colors shrink-0 ${
              selectedStatus === s
                ? 'bg-[#17365D] text-white'
                : 'bg-[#F5F7FA] text-[#182230] hover:bg-slate-200'
            }`}
          >
            {s.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* Tenders List */}
      {loading ? (
        <div className="py-12 text-center text-[#5E6B7A]">Loading open tenders...</div>
      ) : filteredTenders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-[#D8DEE6]">
          <p className="text-base font-semibold text-[#182230]">No tenders match the selected filter</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTenders.map((tender) => (
            <div
              key={tender.id}
              className="bg-white rounded-lg border border-[#D8DEE6] p-6 space-y-3 hover:border-[#17365D] transition-colors shadow-xs"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#17365D] bg-[#17365D]/10 px-2 py-0.5 rounded">
                      {tender.code}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-[#5E6B7A] font-semibold">
                      {tender.departmentName}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#2E7D32]/10 text-[#2E7D32] font-semibold">
                      {tender.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-[#102A43]">
                    <Link href={getTenderLink(tender.id)} className="hover:text-[#17365D] hover:underline">
                      {tender.title}
                    </Link>
                  </h2>

                  <p className="text-sm text-[#5E6B7A] leading-relaxed max-w-4xl">
                    {tender.description}
                  </p>

                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-[#5E6B7A]">
                    <div>Project: <strong className="text-[#182230]">{tender.projectName}</strong></div>
                    <div>Est. Value: <strong className="text-[#102A43] font-mono font-bold">₹ {(tender.estimatedValueInr / 10000000).toFixed(2)} Cr</strong></div>
                    <div>Deadline: <strong className="text-[#B42318]">{tender.submissionDeadline}</strong></div>
                  </div>
                </div>

                <div className="shrink-0 flex flex-col justify-between items-start lg:items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#D8DEE6]">
                  <Link
                    href={getTenderLink(tender.id)}
                    className="px-4 py-2 rounded bg-[#17365D] text-white hover:bg-[#102A43] font-semibold text-xs transition-colors"
                  >
                    View Tender &amp; Apply &rarr;
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
