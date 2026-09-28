'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { DEMO_USERS } from '@/lib/constants';
import { PraviLogo } from '@/components/layout/PraviLogo';

export default function LoginPage() {
  const router = useRouter();
  const { currentUser, switchUser, showToast } = useApp();
  const [selectedUserId, setSelectedUserId] = useState<string>(currentUser.id);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    switchUser(selectedUserId);
    const selected = DEMO_USERS.find(u => u.id === selectedUserId) || DEMO_USERS[0];
    showToast('success', 'Signed In', `Operations active as: ${selected.personaLabel || selected.name}`);
    router.push('/portal/my-work');
  };

  return (
    <div className="max-w-md mx-auto py-12 px-6">
      <div className="bg-white rounded-lg border border-[#D8DEE6] p-6 sm:p-8 space-y-6 shadow-sm">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <PraviLogo showSubtitle={false} />
          </div>
          <h1 className="text-2xl font-bold text-[#102A43]">
            Sign in
          </h1>
          <p className="text-sm text-[#5E6B7A]">
            Select a stakeholder persona to access the operations workspace.
          </p>
        </div>

        {/* Demo Account Selection Form */}
        <form onSubmit={handleSignIn} className="space-y-4">
          <div className="space-y-2">
            {DEMO_USERS.map((user) => {
              const isSelected = selectedUserId === user.id;
              return (
                <label
                  key={user.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-[#17365D] bg-[#F5F7FA] ring-1 ring-[#17365D]'
                      : 'border-[#D8DEE6] hover:bg-[#F5F7FA]'
                  }`}
                >
                  <input
                    type="radio"
                    name="persona"
                    value={user.id}
                    checked={isSelected}
                    onChange={() => setSelectedUserId(user.id)}
                    className="mt-1 text-[#17365D]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#182230]">
                        {user.personaLabel || user.name}
                      </span>
                    </div>
                    <div className="text-xs text-[#5E6B7A] mt-0.5">
                      {user.name} &middot; {user.departmentName}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded bg-[#17365D] hover:bg-[#102A43] text-white font-bold text-sm transition-colors shadow-xs"
          >
            Enter Operations Workspace &rarr;
          </button>
        </form>

        <div className="pt-3 border-t border-[#D8DEE6] text-center">
          <p className="text-xs text-[#5E6B7A]">
            PRAVI Research Infrastructure Project &amp; Coordination Platform
          </p>
        </div>
      </div>
    </div>
  );
}
