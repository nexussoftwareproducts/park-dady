'use client';

import React from 'react';
import Link from 'next/link';
import { Download, WifiOff, MapPin, User } from 'lucide-react';
import { usePwa } from '@/pwa/pwaContext';
import { useUserProfile } from '../hooks/useUserProfile';

export const DriverHeader = () => {
  const { isInstallable, isOffline, promptInstall } = usePwa();
  const { profile } = useUserProfile();

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200 text-zinc-950">
      {isOffline && (
        <div className="bg-zinc-100 text-zinc-800 border-b border-zinc-200 px-4 py-1.5 text-xs text-center font-medium flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          <span>You are offline. Park Dady cached tickets & spots are available.</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Driver Brand Logo (Clean Text Brand) */}
        <Link href="/explore" className="flex items-center gap-2 group">
          <span className="font-black text-2xl tracking-tight text-zinc-950 lowercase">
            park<span className="text-amber-500">dady</span>
          </span>
        </Link>

        {/* Right Actions: Live GPS location pill & User profile indicator */}
        <div className="flex items-center gap-2">
          {profile.address && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shadow-2xs">
              <MapPin className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
              <span className="truncate max-w-[150px]">{profile.address}</span>
            </div>
          )}



          <Link
            href="/profile"
            className="w-9 h-9 rounded-full bg-zinc-950 text-white font-extrabold text-xs flex items-center justify-center hover:bg-zinc-800 transition-colors shadow-xs"
            title={profile.fullName || 'User Profile'}
          >
            {profile.fullName ? (
              profile.fullName.charAt(0).toUpperCase()
            ) : (
              <User className="w-4 h-4" />
            )}
          </Link>
        </div>
      </div>
    </header>
  );
};
