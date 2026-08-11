'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Car, Building2, Download, WifiOff } from 'lucide-react';
import { usePwa } from '@/pwa/pwaContext';

export const Header = () => {
  const pathname = usePathname();
  const { isInstallable, isOffline, promptInstall } = usePwa();

  const isHostDomain =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/my-spots') ||
    pathname.startsWith('/add-spot') ||
    pathname.startsWith('/scanner') ||
    pathname.startsWith('/analytics') ||
    pathname.startsWith('/host');

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200 text-zinc-950">
      {/* Offline Alert Banner */}
      {isOffline && (
        <div className="bg-zinc-100 text-zinc-800 border-b border-zinc-200 px-4 py-1.5 text-xs text-center font-medium flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          <span>You are offline. Park Dady cached tickets & spots are available.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-zinc-950 text-white flex items-center justify-center font-black text-lg shadow-sm">
              P
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-zinc-950">
                Park<span className="text-zinc-500 font-medium">Dady</span>
              </span>
              <div className="flex items-center gap-1">
                <span className="text-[9px] uppercase font-extrabold tracking-wider text-zinc-700 bg-zinc-100 px-1.5 py-0.2 rounded border border-zinc-200">
                  {isHostDomain ? 'Host Mode' : 'Driver App'}
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation Mode Switcher Pills */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="bg-zinc-100 p-1 rounded-xl border border-zinc-200 flex items-center gap-1">
            <Link
              href="/explore"
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                !isHostDomain
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950 hover:bg-white'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              <span>Driver</span>
            </Link>

            <Link
              href="/dashboard"
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                isHostDomain
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950 hover:bg-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Host Space</span>
            </Link>
          </div>


        </div>
      </div>
    </header>
  );
};
