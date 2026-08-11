'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { HostHeader } from '@/features/host/components/navigation/HostHeader';
import { HostBottomNav } from '@/features/host/components/navigation/HostBottomNav';
import { HostGuard } from '@/features/host/components/HostGuard';

export default function HostLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAvailabilityPage = pathname?.startsWith('/host/availability');

  return (
    <HostGuard>
      <div suppressHydrationWarning className="min-h-screen bg-gray-50/50 text-gray-900 flex flex-col font-sans relative">
        {!isAvailabilityPage && <HostHeader />}
        <main suppressHydrationWarning className={`flex-1 w-full max-w-md mx-auto ${isAvailabilityPage ? 'pb-8' : 'pb-24'}`}>
          {children}
        </main>
        {!isAvailabilityPage && <HostBottomNav />}
      </div>
    </HostGuard>
  );
}
