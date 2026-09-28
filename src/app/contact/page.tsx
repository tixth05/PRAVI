'use client';

import React from 'react';
import Link from 'next/link';

export default function ContactPage() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-6 space-y-8">
      {/* Breadcrumb */}
      <div className="text-xs text-[#5E6B7A]">
        <Link href="/" className="hover:underline">Home</Link> &middot; <span>Contact &amp; Help Desk</span>
      </div>

      {/* Header */}
      <div className="space-y-2 border-b border-[#D8DEE6] pb-4">
        <h1 className="text-3xl font-bold text-[#102A43]">
          Contact &amp; Help Desk
        </h1>
        <p className="text-base text-[#5E6B7A]">
          Get in touch with infrastructure departments, clearance authorities, or technical support.
        </p>
      </div>

      {/* Contact Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Help Desk */}
        <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 space-y-3 shadow-xs">
          <h2 className="text-lg font-bold text-[#17365D]">
            Central Coordination Desk
          </h2>
          <div className="space-y-2 text-sm text-[#5E6B7A]">
            <p><strong className="text-[#182230]">Address:</strong> Sector 10A, Gandhinagar, Gujarat 382010</p>
            <p><strong className="text-[#182230]">Working Hours:</strong> Monday &ndash; Saturday: 10:00 AM to 5:30 PM</p>
            <p><strong className="text-[#182230]">Helpline:</strong> +91 (079) 2325-1801 / 1802</p>
            <p><strong className="text-[#182230]">Email:</strong> support@pravi-research.org</p>
          </div>
        </div>

        {/* Nodal Clearance Desks */}
        <div className="bg-white border border-[#D8DEE6] rounded-lg p-6 space-y-3 shadow-xs">
          <h2 className="text-lg font-bold text-[#17365D]">
            Department Contacts
          </h2>
          <div className="space-y-2 text-sm text-[#5E6B7A]">
            <p><strong className="text-[#182230]">Roads &amp; Buildings:</strong> Superintending Engineer (State Highways)</p>
            <p><strong className="text-[#182230]">Western Railway:</strong> Chief Railway Safety Officer (Vadodara Div)</p>
            <p><strong className="text-[#182230]">Water Resources:</strong> Executive Engineer (Bulk Feeder Wing)</p>
            <p><strong className="text-[#182230]">Power Grid (GUVNL):</strong> Deputy Chief Engineer (Transmission)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
