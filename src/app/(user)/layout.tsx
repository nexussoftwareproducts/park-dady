'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { DriverHeader } from '@/features/user/components/DriverHeader';
import { UserBottomNav } from '@/features/user/components/UserBottomNav';
import { useUserProfile } from '@/features/user/hooks/useUserProfile';
import { Loader2 } from 'lucide-react';

export default function UserLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, isLoaded } = useUserProfile();
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);

  const isExplorePage = pathname === '/explore';
  const isMapRoute = pathname === '/map';
  const isSpotDetailsPage = pathname.startsWith('/spot/');
  const isBookingsPage = pathname === '/bookings';
  const isActiveTicketPage = pathname === '/active-ticket';
  const isGaragePage = pathname === '/garage';

  const isLoggedIn = Boolean(
    profile.fullName || profile.email || (profile.id && profile.id !== 'usr_guest')
  );

  useEffect(() => {
    if (isLoaded && !isLoggedIn) {
      router.push('/user-login');
    }
  }, [isLoaded, isLoggedIn, router]);

  // Listen to custom map fullscreen event to hide bottom navigation bar
  useEffect(() => {
    const handleMapFullscreen = (e: Event) => {
      const customEvent = e as CustomEvent<{ isFullscreen: boolean }>;
      setIsMapFullscreen(Boolean(customEvent.detail?.isFullscreen));
    };

    window.addEventListener('parkdady-map-fullscreen', handleMapFullscreen);
    return () => window.removeEventListener('parkdady-map-fullscreen', handleMapFullscreen);
  }, []);

  const hideHeader =
    isExplorePage ||
    isMapRoute ||
    isSpotDetailsPage ||
    isMapFullscreen ||
    isBookingsPage ||
    isActiveTicketPage ||
    isGaragePage;

  const hideBottomNav = isMapRoute || isMapFullscreen || isSpotDetailsPage || isActiveTicketPage;

  // Block rendering and show loader if unauthenticated
  if (!isLoaded || !isLoggedIn) {
    return (
      <div suppressHydrationWarning className="min-h-screen bg-zinc-50 flex items-center justify-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <div className="text-center space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
          <p className="text-xs font-bold text-zinc-500">
            {!isLoaded ? 'Loading...' : 'Authentication required. Redirecting to login...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      suppressHydrationWarning
      className={`min-h-screen bg-zinc-50 text-zinc-950 flex flex-col font-[var(--font-noto-sans),Inter,sans-serif] ${
        hideBottomNav ? 'pb-0' : 'pb-20'
      }`}
    >
      {!hideHeader && <DriverHeader />}
      <main className={`flex-1 w-full mx-auto ${hideBottomNav ? 'p-0 max-w-none' : 'max-w-7xl p-4 sm:p-6'}`}>
        {children}
      </main>
      {!hideBottomNav && <UserBottomNav />}
    </div>
  );
}
