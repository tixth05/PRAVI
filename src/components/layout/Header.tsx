'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { PraviLogo } from './PraviLogo';
import { Search, Bell, Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { DEMO_USERS } from '@/lib/constants';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, unreadNotificationsCount, notifications, markNotificationAsRead, switchUser } = useApp();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isPersonaOpen, setIsPersonaOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);

  // Check if current route is authenticated operational portal
  const isOperationalRoute = pathname.startsWith('/portal') ||
    pathname.startsWith('/my-work') ||
    pathname === '/approvals' ||
    pathname === '/inspections' ||
    pathname === '/maintenance';

  const publicNavLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/services', label: 'Services' },
    { href: '/projects', label: 'Projects' },
    { href: '/tenders', label: 'Tenders' },
    { href: '/departments', label: 'Departments' },
    { href: '/contact', label: 'Contact' },
  ];

  const getOperationalNavLinks = () => {
    // ROLE 1: GOVERNMENT ADMINISTRATOR / IAS
    if (currentUser.role === 'GOVERNMENT_ADMIN' || (currentUser.role as any) === 'EXECUTIVE') {
      return [
        { href: '/portal/my-work', label: 'Portfolio Overview' },
        { href: '/portal/projects', label: 'Projects' },
        { href: '/portal/assets', label: 'Assets' },
        { href: '/portal/approvals', label: 'Approvals' },
        { href: '/portal/tenders', label: 'Tenders & Bids' },
        { href: '/portal/audit', label: 'Audit Trail' },
      ];
    }

    // ROLE 2: DEPARTMENT OFFICER / DIRECTOR (Department determines scope)
    if (currentUser.role === 'DEPARTMENT_OFFICER' || (currentUser.role as any) === 'PROJECT_MANAGER' || (currentUser.role as any) === 'APPROVAL_OFFICER' || (currentUser.role as any) === 'SOU_HEAD') {
      if (currentUser.department === 'TOURISM_SOU') {
        return [
          { href: '/portal/my-work', label: 'My Work' },
          { href: '/portal/requests', label: 'My Requests' },
          { href: '/portal/projects', label: 'Projects' },
          { href: '/portal/documents', label: 'Documents' },
        ];
      }
      if (currentUser.department === 'RAILWAYS') {
        return [
          { href: '/portal/my-work', label: 'My Work' },
          { href: '/portal/approvals', label: 'Railway Clearances' },
          { href: '/portal/projects', label: 'Related Projects' },
          { href: '/portal/documents', label: 'Documents' },
        ];
      }
      // Roads & Buildings / Executing Department
      return [
        { href: '/portal/my-work', label: 'My Work' },
        { href: '/portal/requests', label: 'Requests' },
        { href: '/portal/projects', label: 'Projects' },
        { href: '/portal/assets', label: 'Assets' },
        { href: '/portal/approvals', label: 'Approvals' },
        { href: '/portal/tenders', label: 'Tenders' },
        { href: '/portal/inspections', label: 'Inspections' },
      ];
    }

    // ROLE 3: CONTRACTOR
    if (currentUser.role === 'CONTRACTOR') {
      return [
        { href: '/portal/my-work', label: 'My Work' },
        { href: '/portal/tenders', label: 'Open Tenders' },
        { href: '/portal/tenders?filter=my', label: 'My Applications' },
        { href: '/portal/projects', label: 'My Projects' },
        { href: '/portal/documents', label: 'Documents' },
      ];
    }

    // ROLE 4: FIELD ENGINEER / INSPECTION OFFICER
    if (currentUser.role === 'FIELD_ENGINEER' || (currentUser.role as any) === 'FIELD_INSPECTOR') {
      return [
        { href: '/portal/my-work', label: 'My Work' },
        { href: '/portal/inspections', label: 'Inspections' },
        { href: '/portal/projects', label: 'Projects' },
        { href: '/portal/assets', label: 'Asset 360' },
        { href: '/portal/maintenance', label: 'Work Orders' },
      ];
    }

    return [
      { href: '/portal/my-work', label: 'My Work' },
      { href: '/portal/projects', label: 'Projects' },
      { href: '/portal/approvals', label: 'Approvals' },
    ];
  };

  const operationalNavLinks = getOperationalNavLinks();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickSearch.trim()) {
      router.push(`/track?ref=${encodeURIComponent(quickSearch.trim())}`);
    }
  };

  /* ========================================================
     AUTHENTICATED OPERATIONS HEADER
     ======================================================== */
  if (isOperationalRoute) {
    return (
      <header className="bg-white border-b border-[#D8DEE6] sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-3 flex items-center justify-between gap-4">
          <Link href="/portal/my-work">
            <PraviLogo showSubtitle={true} />
          </Link>

          {/* Operations Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 text-[15px] font-medium text-[#182230]">
            {operationalNavLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/portal/my-work' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded transition-colors ${
                    isActive
                      ? 'bg-[#17365D] text-white font-semibold'
                      : 'hover:bg-[#F5F7FA] text-[#182230]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Notifications, User Name, Logout */}
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                aria-label="Notifications"
                className="p-2 rounded border border-[#D8DEE6] text-[#5E6B7A] hover:bg-[#F5F7FA] relative"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#B42318] text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-lg shadow-lg border border-[#D8DEE6] p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-[#D8DEE6] mb-2">
                    <span className="font-bold text-xs text-[#182230]">Notifications</span>
                    <span className="text-[11px] text-[#5E6B7A]">{notifications.length} item(s)</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-2 text-xs">
                    {notifications.length === 0 ? (
                      <div className="py-4 text-center text-[#5E6B7A]">No new notifications</div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => {
                            markNotificationAsRead(n.id);
                            setIsNotifOpen(false);
                          }}
                          className={`p-2.5 rounded cursor-pointer transition-colors ${
                            n.read ? 'bg-[#F5F7FA] opacity-75' : 'bg-blue-50/70 border-l-2 border-[#17365D]'
                          }`}
                        >
                          <div className="font-bold text-[#182230]">{n.title}</div>
                          <div className="text-[12px] text-[#5E6B7A] mt-0.5">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Demo Persona Switcher */}
            <div className="relative">
              <button
                onClick={() => setIsPersonaOpen(!isPersonaOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-[#D8DEE6] bg-[#F8FAFC] hover:bg-slate-100 text-xs text-[#182230] transition-colors"
                title="Switch Demo Persona"
              >
                <span className="text-[#5E6B7A] hidden md:inline">Viewing as:</span>
                <span className="font-bold text-[#17365D]">
                  {currentUser.personaLabel || currentUser.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5E6B7A]" />
              </button>

              {isPersonaOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsPersonaOpen(false)} 
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-xl border border-[#D8DEE6] p-2 z-50">
                    <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5E6B7A] border-b border-[#EDF2F7] mb-1">
                      Switch Demo Persona
                    </div>
                    <div className="space-y-0.5">
                      {DEMO_USERS.map((user) => {
                        const isSelected = currentUser.id === user.id;
                        return (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => {
                              switchUser(user.id);
                              setIsPersonaOpen(false);
                            }}
                            className={`w-full text-left px-2.5 py-2 rounded flex items-start gap-2.5 text-xs transition-colors ${
                              isSelected
                                ? 'bg-[#17365D] text-white font-medium'
                                : 'hover:bg-[#F5F7FA] text-[#182230]'
                            }`}
                          >
                            <span className="mt-0.5 text-sm flex-shrink-0">
                              {isSelected ? '●' : '○'}
                            </span>
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold truncate">
                                {user.personaLabel || user.name}
                              </div>
                              <div className={`text-[11px] truncate ${
                                isSelected ? 'text-blue-100' : 'text-[#5E6B7A]'
                              }`}>
                                {user.name} ({user.departmentName.split(' ')[0]})
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Officer Name & Role */}
            <div className="hidden lg:flex flex-col text-right">
              <span className="text-[13px] font-semibold text-[#182230] leading-tight">{currentUser.name}</span>
              <span className="text-[10px] text-[#5E6B7A]">{currentUser.role.replace(/_/g, ' ')}</span>
            </div>

            {/* Logout / Switch to Public */}
            <Link
              href="/"
              title="Exit Operations Portal to Public Site"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#D8DEE6] text-xs font-semibold text-[#5E6B7A] hover:text-[#B42318] hover:border-[#B42318] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Public Site</span>
            </Link>

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-1.5 rounded border border-[#D8DEE6] text-[#182230]"
              aria-label="Toggle Navigation"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-[#D8DEE6] px-6 py-3 space-y-1 bg-[#F5F7FA]">
            {operationalNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className={`block px-3 py-2 rounded text-sm font-semibold ${
                  pathname === link.href ? 'bg-[#17365D] text-white' : 'text-[#182230] hover:bg-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </header>
    );
  }

  /* ========================================================
     PUBLIC WEBSITE HEADER
     ======================================================== */
  return (
    <header className="bg-white border-b border-[#D8DEE6] sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
        {/* Clean PRAVI Logo */}
        <Link href="/">
          <PraviLogo showSubtitle={true} />
        </Link>

        {/* Public Navigation: Home, About, Services, Projects, Tenders, Departments, Contact */}
        <nav className="hidden lg:flex items-center gap-2 text-[15px] font-medium text-[#182230]">
          {publicNavLinks.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded transition-colors ${
                  isActive
                    ? 'text-[#17365D] font-bold border-b-2 border-[#17365D]'
                    : 'text-[#182230] hover:text-[#17365D]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Header Actions: [Track Application], [Search], [Login] */}
        <div className="flex items-center gap-3">
          {/* Quick Search */}
          {showSearchInput ? (
            <form onSubmit={handleSearchSubmit} className="flex items-center relative">
              <input
                type="text"
                autoFocus
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Reference # or project..."
                className="text-xs px-3 py-1.5 pr-7 rounded border border-[#D8DEE6] bg-[#F5F7FA] text-[#182230] w-48 sm:w-60 focus:bg-white focus:outline-none focus:border-[#17365D]"
              />
              <button
                type="button"
                onClick={() => setShowSearchInput(false)}
                className="absolute right-2 text-[#5E6B7A] hover:text-[#182230]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <button
              onClick={() => setShowSearchInput(true)}
              className="p-2 rounded border border-[#D8DEE6] text-[#5E6B7A] hover:text-[#182230] hover:bg-[#F5F7FA] transition-colors"
              aria-label="Search"
              title="Search reference # or project"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {/* Track Application Button */}
          <Link
            href="/track"
            className="hidden sm:inline-flex px-3.5 py-1.5 rounded border border-[#17365D] text-[#17365D] hover:bg-slate-50 text-xs font-semibold transition-colors"
          >
            Track Application
          </Link>

          {/* Login or Enter Portal */}
          <Link
            href="/portal/my-work"
            className="px-4 py-1.5 rounded bg-[#17365D] text-white hover:bg-[#102A43] text-xs font-semibold shadow-xs transition-colors"
          >
            Operations Portal
          </Link>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden p-1.5 rounded border border-[#D8DEE6] text-[#182230]"
            aria-label="Toggle Navigation"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Public Nav Drawer */}
      {isMenuOpen && (
        <div className="lg:hidden border-t border-[#D8DEE6] px-6 py-3 space-y-1 bg-[#F5F7FA]">
          {publicNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsMenuOpen(false)}
              className={`block px-3 py-2 rounded text-sm font-semibold ${
                pathname === link.href ? 'bg-[#17365D] text-white' : 'text-[#182230] hover:bg-white'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#D8DEE6] flex gap-2">
            <Link
              href="/track"
              onClick={() => setIsMenuOpen(false)}
              className="flex-1 text-center py-2 rounded border border-[#17365D] text-[#17365D] text-xs font-semibold"
            >
              Track Application
            </Link>
            <Link
              href="/portal/my-work"
              onClick={() => setIsMenuOpen(false)}
              className="flex-1 text-center py-2 rounded bg-[#17365D] text-white text-xs font-semibold"
            >
              Operations Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
