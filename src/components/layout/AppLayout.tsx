'use client';

import React from 'react';
import { TopUtilityBar } from './TopUtilityBar';
import { Header } from './Header';
import { Footer } from './Footer';

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen bg-[#F5F7FA] text-[#182230] font-sans">
      <TopUtilityBar />
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
};
