'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import { supabase } from '@/lib/supabase';

export const HostGuard = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuthStatus = async () => {
      // Standalone onboarding and status pages are accessible
      if (
        pathname === '/onboarding' ||
        pathname === '/status' ||
        pathname === '/host/onboarding' ||
        pathname === '/host/status'
      ) {
        setIsAuthorized(true);
        return;
      }

      const saved = localStorage.getItem('parkdady_current_host_app');
      if (!saved) {
        // Auto-seed default approved host session
        const defaultHost: HostRegistrationApplication = {
          id: 'local_1',
          userId: 'user_1',
          email: 'host@parkdady.com',
          basicInfo: {
            fullName: 'Host User',
            mobileNumber: '9999999999',
            city: 'Bengaluru',
            emergencyContact: '',
            termsAccepted: true,
          },
          kyc: {
            idType: 'aadhaar',
            idNumber: '123456789012',
            frontImageUrl: '',
            backImageUrl: '',
            selfieUrl: '',
          },
          firstParking: {
            name: 'My Parking Space',
            parkingType: 'garage',
            address: 'Vijaya Nagar, Bengaluru',
            lat: 12.9716,
            lng: 77.5946,
            pricing: { hourly: 40, daily: 250 },
            vehicleTypes: ['car'],
            amenities: { cctv: true, securityGuard: true, coveredParking: true, evCharging: false, lighting: true, wheelchairAccessible: false },
            schedule: { openingTime: '00:00', closingTime: '23:59', workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
            images: { coverUrl: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600&q=80', galleryUrls: [] },
            totalSpaces: 3,
          },
          status: 'approved',
        };
        localStorage.setItem('parkdady_current_host_app', JSON.stringify(defaultHost));
        setIsAuthorized(true);
        return;
      }

      try {
        const app: HostRegistrationApplication = JSON.parse(saved);
        let currentStatus = app.status || 'approved';

        // Sync status from Supabase if configured
        if (supabase && app.email) {
          try {
            const { data } = await supabase
              .from('host_profiles')
              .select('verification_status')
              .eq('email', app.email)
              .maybeSingle();

            if (data && data.verification_status) {
              currentStatus = data.verification_status as any;
            }
          } catch (e) {
            console.warn('Supabase status sync skipped', e);
          }
        }

        setIsAuthorized(true);
      } catch {
        setIsAuthorized(true);
      }
    };

    checkAuthStatus();
  }, [pathname, router]);

  if (isAuthorized === null) {
    return (
      <div suppressHydrationWarning className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
        <div suppressHydrationWarning className="w-8 h-8 border-3 border-zinc-950 border-t-transparent rounded-full animate-spin mb-3" />
        <span suppressHydrationWarning className="text-xs font-bold text-zinc-600">Loading Host Portal...</span>
      </div>
    );
  }

  return <>{children}</>;
};
