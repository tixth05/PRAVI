'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, Notification } from '@/types';
import { DEMO_USERS } from '@/lib/constants';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}

interface AppContextType {
  currentUser: UserProfile;
  setCurrentUser: (user: UserProfile) => void;
  switchRole: (role: UserRole) => void;
  switchUser: (userId: string) => void;
  fontSize: 'normal' | 'large' | 'larger';
  setFontSize: (size: 'normal' | 'large' | 'larger') => void;
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  language: 'en' | 'gu' | 'hi';
  setLanguage: (lang: 'en' | 'gu' | 'hi') => void;
  refreshKey: number;
  triggerRefresh: () => void;
  toasts: Toast[];
  showToast: (type: Toast['type'], title: string, message: string) => void;
  dismissToast: (id: string) => void;
  notifications: Notification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEMO_USERS[0]);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'larger'>('normal');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [language, setLanguage] = useState<'en' | 'gu' | 'hi'>('en');
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Hydrate persistent state from localStorage and cookie
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('pravi_current_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        const match = DEMO_USERS.find(u => u.id === parsed.id) || 
                      DEMO_USERS.find(u => u.role === parsed.role);
        if (match) {
          setCurrentUser(match);
          document.cookie = `pravi_persona_id=${match.id}; path=/; max-age=86400`;
        }
      }
      const savedLang = localStorage.getItem('pravi_lang');
      if (savedLang === 'en' || savedLang === 'gu' || savedLang === 'hi') setLanguage(savedLang);
      const savedSize = localStorage.getItem('pravi_font_size');
      if (savedSize === 'normal' || savedSize === 'large' || savedSize === 'larger') setFontSize(savedSize);
      const savedContrast = localStorage.getItem('pravi_contrast');
      if (savedContrast === 'true') setHighContrast(true);
    } catch {}
  }, []);

  const switchUser = (userId: string) => {
    const match = DEMO_USERS.find(u => u.id === userId) || DEMO_USERS[0];
    setCurrentUser(match);
    try {
      localStorage.setItem('pravi_current_user', JSON.stringify(match));
      document.cookie = `pravi_persona_id=${match.id}; path=/; max-age=86400`;
    } catch {}
    showToast('info', 'Switched Persona', `Now viewing as: ${match.personaLabel || match.name} (${match.role.replace(/_/g, ' ')})`);
    triggerRefresh();
  };

  const switchRole = (role: UserRole) => {
    const match = DEMO_USERS.find(u => u.role === role) || DEMO_USERS[0];
    switchUser(match.id);
  };

  const triggerRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const showToast = (type: Toast['type'], title: string, message: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      dismissToast(id);
    }, 5000);
  };

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Fetch in-app notifications for active persona
  useEffect(() => {
    fetch(`/api/notifications?userId=${currentUser.id}&role=${currentUser.role}`)
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data) {
          setNotifications(json.data);
        }
      })
      .catch(() => {});
  }, [currentUser, refreshKey]);

  const markNotificationAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch {}
  };

  const unreadNotificationsCount = notifications.filter(n => !n.read).length;

  const resetDemoData = async () => {
    try {
      const res = await fetch('/api/reset-demo', { method: 'POST' });
      if (res.ok) {
        showToast('success', 'Demo Reset', 'Platform state has been reset to baseline.');
        triggerRefresh();
      }
    } catch (e) {
      showToast('error', 'Error', 'Failed to reset demo data');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchRole,
        switchUser,
        fontSize,
        setFontSize,
        highContrast,
        setHighContrast,
        language,
        setLanguage,
        refreshKey,
        triggerRefresh,
        toasts,
        showToast,
        dismissToast,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        resetDemoData
      }}
    >
      <div className={`min-h-screen ${highContrast ? 'contrast-high bg-black text-white' : 'bg-slate-50 text-slate-900'} ${
        fontSize === 'large' ? 'text-lg' : fontSize === 'larger' ? 'text-xl' : 'text-base'
      }`}>
        {children}
        {/* Toast Container */}
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full px-4 pointer-events-none" aria-live="polite">
          {toasts.map(t => (
            <div
              key={t.id}
              role="alert"
              className={`pointer-events-auto p-4 rounded-lg shadow-lg border flex items-start justify-between gap-3 animate-in fade-in slide-in-from-bottom-3 ${
                t.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-100 dark:border-emerald-700'
                  : t.type === 'error'
                  ? 'bg-rose-50 border-rose-300 text-rose-950 dark:bg-rose-950 dark:text-rose-100 dark:border-rose-700'
                  : t.type === 'warning'
                  ? 'bg-amber-50 border-amber-300 text-amber-950 dark:bg-amber-950 dark:text-amber-100 dark:border-amber-700'
                  : 'bg-gov-50 border-gov-300 text-gov-950 dark:bg-gov-950 dark:text-gov-100 dark:border-gov-700'
              }`}
            >
              <div className="flex-1">
                <div className="font-semibold text-sm">{t.title}</div>
                <div className="text-xs mt-0.5 leading-relaxed">{t.message}</div>
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-slate-500 hover:text-slate-800 p-1 rounded font-bold"
                aria-label="Close notification"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
