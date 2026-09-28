'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';

export function TopUtilityBar() {
  const { fontSize, setFontSize, highContrast, setHighContrast, language, setLanguage, currentUser } = useApp();

  return (
    <div className="bg-[#0F2942] text-slate-200 text-[12px] border-b border-[#1E3E60] px-4 sm:px-8 py-1.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Department Identity & Skip Link */}
        <div className="flex items-center gap-3">
          <a href="#main-content" className="sr-only focus:not-sr-only focus:bg-amber-500 focus:text-slate-950 focus:px-2 focus:py-1 focus:rounded text-xs font-bold">
            Skip to Main Content
          </a>
          <span className="font-semibold text-slate-100 tracking-wide">
            State Infrastructure Administration
          </span>
          <span className="text-slate-500 hidden sm:inline">•</span>
          <span className="text-slate-300 hidden sm:inline">
            Public Works & Multi-Agency Coordination
          </span>
        </div>

        {/* Right: Accessibility, Language, Contact & Login */}
        <div className="flex items-center gap-4 text-[12px]">
          {/* Text Size Resizer */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 mr-1 hidden sm:inline">Text Size:</span>
            <button
              onClick={() => setFontSize('normal')}
              aria-label="Standard Text Size"
              className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${fontSize === 'normal' ? 'bg-[#1F4E79] text-white' : 'text-slate-300 hover:text-white'}`}
            >
              A-
            </button>
            <button
              onClick={() => setFontSize('large')}
              aria-label="Large Text Size"
              className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${fontSize === 'large' ? 'bg-[#1F4E79] text-white' : 'text-slate-300 hover:text-white'}`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize('larger')}
              aria-label="Extra Large Text Size"
              className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${fontSize === 'larger' ? 'bg-[#1F4E79] text-white' : 'text-slate-300 hover:text-white'}`}
            >
              A+
            </button>
          </div>

          <span className="text-slate-600">|</span>

          {/* High Contrast Toggle */}
          <button
            onClick={() => setHighContrast(!highContrast)}
            className="text-slate-300 hover:text-white transition-colors"
          >
            {highContrast ? 'Standard' : 'High Contrast'}
          </button>

          <span className="text-slate-600">|</span>

          {/* Language Selector */}
          <div className="flex items-center gap-1.5 text-[11px]">
            <button
              onClick={() => setLanguage('en')}
              className={`${language === 'en' ? 'text-amber-400 font-bold' : 'text-slate-300 hover:text-white'}`}
            >
              English
            </button>
            <span className="text-slate-600">/</span>
            <button
              onClick={() => setLanguage('gu')}
              className={`${language === 'gu' ? 'text-amber-400 font-bold' : 'text-slate-300 hover:text-white'}`}
            >
              ગુજરાતી
            </button>
            <span className="text-slate-600">/</span>
            <button
              onClick={() => setLanguage('hi')}
              className={`${language === 'hi' ? 'text-amber-400 font-bold' : 'text-slate-300 hover:text-white'}`}
            >
              हिन्दी
            </button>
          </div>

          <span className="text-slate-600">|</span>

          <Link href="/contact" className="text-slate-300 hover:text-white hidden md:inline">
            Help & Contact
          </Link>

          <span className="text-slate-600 hidden md:inline">|</span>

          {/* Operational Sign In */}
          <Link
            href="/login"
            className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            <span>{currentUser ? `${currentUser.name.split(' ')[0]} (${currentUser.role.replace(/_/g, ' ')})` : 'Staff Sign In'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
