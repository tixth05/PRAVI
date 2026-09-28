'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Building2, 
  Send, 
  FolderGit2, 
  FileSpreadsheet, 
  Building, 
  FileCheck2, 
  ClipboardCheck, 
  Wrench, 
  GitMerge, 
  MapPin, 
  ShieldAlert, 
  History,
  X
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const { currentUser, refreshKey } = useApp();
  const [stats, setStats] = useState<{
    pendingApprovals: number;
    blockedDependencies: number;
    overdueInspections: number;
    pendingMaintenance: number;
    totalRequests: number;
    openTenders: number;
  }>({
    pendingApprovals: 2,
    blockedDependencies: 2,
    overdueInspections: 1,
    pendingMaintenance: 1,
    totalRequests: 1,
    openTenders: 1
  });

  useEffect(() => {
    fetch('/api/summary')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          setStats({
            pendingApprovals: json.data.pendingApprovals,
            blockedDependencies: json.data.blockedDependencies,
            overdueInspections: json.data.overdueInspections,
            pendingMaintenance: json.data.pendingMaintenance,
            totalRequests: json.data.totalRequests || 1,
            openTenders: json.data.openTenders || 1
          });
        }
      })
      .catch(() => {});
  }, [refreshKey]);

  const navItems = [
    {
      label: 'Overview & Attention',
      href: '/',
      icon: LayoutDashboard,
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'APPROVAL_OFFICER', 'CONTRACTOR', 'FIELD_INSPECTOR', 'SOU_HEAD', 'ADMIN'],
    },
    {
      label: 'My Actionable Work',
      href: '/my-work',
      icon: CheckSquare,
      badge: 3,
      badgeVariant: 'warning',
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'APPROVAL_OFFICER', 'CONTRACTOR', 'FIELD_INSPECTOR', 'SOU_HEAD', 'ADMIN'],
    },
    {
      label: 'Department Workspaces',
      href: '/departments',
      icon: Building2,
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'SOU_HEAD', 'ADMIN'],
    },
    {
      label: 'Inter-Dept Requests',
      href: '/inter-departmental',
      icon: Send,
      badge: stats.totalRequests,
      badgeVariant: 'info',
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'SOU_HEAD', 'ADMIN'],
    },
    {
      label: 'Projects & Corridors',
      href: '/projects',
      icon: FolderGit2,
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'APPROVAL_OFFICER', 'SOU_HEAD', 'ADMIN'],
    },
    {
      label: 'Tenders & e-Bidding',
      href: '/tenders',
      icon: FileSpreadsheet,
      badge: stats.openTenders,
      badgeVariant: 'info',
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'CONTRACTOR', 'ADMIN'],
    },
    {
      label: 'Assets 360 Inventory',
      href: '/assets',
      icon: Building,
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'APPROVAL_OFFICER', 'FIELD_INSPECTOR', 'CONTRACTOR', 'ADMIN'],
    },
    {
      label: 'Cross-Dept Approvals',
      href: '/approvals',
      icon: FileCheck2,
      badge: stats.pendingApprovals,
      badgeVariant: 'danger',
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'APPROVAL_OFFICER', 'ADMIN'],
    },
    {
      label: 'Field Inspections',
      href: '/inspections',
      icon: ClipboardCheck,
      badge: stats.overdueInspections,
      badgeVariant: 'warning',
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'FIELD_INSPECTOR', 'ADMIN'],
    },
    {
      label: 'Maintenance & Work Orders',
      href: '/maintenance',
      icon: Wrench,
      badge: stats.pendingMaintenance,
      badgeVariant: 'info',
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'CONTRACTOR', 'ADMIN'],
    },
    {
      label: 'GIS Spatial Map',
      href: '/map',
      icon: MapPin,
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'APPROVAL_OFFICER', 'FIELD_INSPECTOR', 'CONTRACTOR', 'SOU_HEAD', 'ADMIN'],
    },
    {
      label: 'Risk Intelligence',
      href: '/risk',
      icon: ShieldAlert,
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'ADMIN'],
    },
    {
      label: 'Auditable History Log',
      href: '/audit',
      icon: History,
      roles: ['EXECUTIVE', 'PROJECT_MANAGER', 'APPROVAL_OFFICER', 'ADMIN'],
    },
  ];

  const visibleNav = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/60 lg:hidden backdrop-blur-xs"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-[88px] bottom-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar Navigation"
      >
        <div className="p-4 overflow-y-auto flex-1">
          {/* Active Persona Banner */}
          <div className="mb-4 p-3 rounded-lg bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
              Active Persona
            </div>
            <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
              {currentUser.name}
            </div>
            <div className="text-[11px] text-gov-700 dark:text-gov-400 font-medium truncate">
              {currentUser.departmentName}
            </div>
          </div>

          <nav className="space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gov-600 ${
                    isActive
                      ? 'bg-gov-700 text-white dark:bg-gov-600 font-semibold shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? 'bg-white text-gov-800'
                          : item.badgeVariant === 'danger'
                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
                          : item.badgeVariant === 'warning'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center justify-between">
            <span>Workflow Engine:</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">● Active</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span>Human-in-Loop:</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">Mandatory</span>
          </div>
        </div>
      </aside>
    </>
  );
};
