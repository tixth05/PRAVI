'use client';

import React from 'react';
import Link from 'next/link';
import { PraviLogo } from './PraviLogo';

export function Footer() {
  return (
    <footer className="bg-[#102A43] text-slate-300 text-xs border-t-2 border-[#D99A2B] mt-20 font-sans">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-[#1E3E60]">
          {/* Column 1: PRAVI Research */}
          <div className="space-y-3">
            <PraviLogo showSubtitle={false} lightMode={true} />
            <p className="text-[13px] text-slate-300 leading-relaxed pt-1">
              Infrastructure Project &amp; Coordination Platform. Plan, request and track infrastructure projects across departments.
            </p>
          </div>

          {/* Column 2: Services & Projects */}
          <div>
            <div className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Services &amp; Projects
            </div>
            <ul className="space-y-2 text-[13px]">
              <li><Link href="/services" className="hover:text-amber-300 transition-colors">Services Directory</Link></li>
              <li><Link href="/services/request" className="hover:text-amber-300 transition-colors">Start a Request</Link></li>
              <li><Link href="/track" className="hover:text-amber-300 transition-colors">Track Application</Link></li>
              <li><Link href="/projects" className="hover:text-amber-300 transition-colors">Projects Pipeline</Link></li>
              <li><Link href="/tenders" className="hover:text-amber-300 transition-colors">Tenders &amp; Procurement</Link></li>
              <li><Link href="/departments" className="hover:text-amber-300 transition-colors">Departments</Link></li>
            </ul>
          </div>

          {/* Column 3: Help & Accessibility */}
          <div>
            <div className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Help &amp; Accessibility
            </div>
            <ul className="space-y-2 text-[13px]">
              <li><Link href="/contact" className="hover:text-amber-300 transition-colors">Help Desk</Link></li>
              <li><Link href="/about" className="hover:text-amber-300 transition-colors">Accessibility Statement</Link></li>
              <li><Link href="/contact" className="hover:text-amber-300 transition-colors">Contact</Link></li>
              <li><Link href="/contact" className="hover:text-amber-300 transition-colors">Feedback</Link></li>
            </ul>
          </div>

          {/* Column 4: Legal & System */}
          <div>
            <div className="text-white font-bold text-xs uppercase tracking-wider mb-3">
              Legal &amp; Terms
            </div>
            <ul className="space-y-2 text-[13px]">
              <li><Link href="/about" className="hover:text-amber-300 transition-colors">Legal &amp; Governance</Link></li>
              <li><Link href="/about" className="hover:text-amber-300 transition-colors">Privacy Notice</Link></li>
              <li><Link href="/about" className="hover:text-amber-300 transition-colors">Terms of Use</Link></li>
              <li><Link href="/portal/my-work" className="hover:text-amber-300 transition-colors">Operations Sign-In</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-slate-400">
          <div>
            &copy; 2026 PRAVI Research &middot; <span className="text-slate-500">Prototype</span>
          </div>
          <div className="text-[12px] text-slate-400">
            Infrastructure Project &amp; Coordination Platform
          </div>
        </div>
      </div>
    </footer>
  );
}
