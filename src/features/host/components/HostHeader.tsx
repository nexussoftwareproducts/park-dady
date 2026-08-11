'use client';

import React from 'react';
import Link from 'next/link';
import { Download, WifiOff, Building2, Plus } from 'lucide-react';
import { usePwa } from '@/pwa/pwaContext';

export const HostHeader = () => {
  const { isInstallable, isOffline, promptInstall } = usePwa();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200 text-zinc-950">
      {isOffline && (
        <div className="bg-zinc-100 text-zinc-800 border-b border-zinc-200 px-4 py-1.5 text-xs text-center font-medium flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          <span>You are offline. Host workspace controls available.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Host Brand Logo */}
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-black text-lg shadow-sm">
            H
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-zinc-950">
              Park<span className="text-zinc-500 font-medium">Host</span>
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[9px] uppercase font-extrabold tracking-wider text-zinc-700 bg-zinc-100 px-1.5 py-0.2 rounded border border-zinc-200 flex items-center gap-1">
                <Building2 className="w-2.5 h-2.5" /> Host Workspace
              </span>
            </div>
          </div>
        </Link>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/onboarding"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold shadow-sm transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Space</span>
          </Link>

          {isInstallable && (
            <button
              onClick={promptInstall}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-950 border border-zinc-200 text-xs font-bold transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
