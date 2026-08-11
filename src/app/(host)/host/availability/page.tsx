'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Sparkles, Building2, MapPin, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { HostAvailabilityManager } from '@/features/host/components/HostAvailabilityManager';

export default function SpaceAvailabilityPage() {
  const [spaces, setSpaces] = useState<any[]>([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch host spaces from Supabase DB or local storage
  useEffect(() => {
    async function loadHostSpaces() {
      setIsLoading(true);
      try {
        if (supabase) {
          const { data } = await supabase
            .from('parking_spaces')
            .select('*, parking_images(*)');

          if (data && data.length > 0) {
            setSpaces(data);
            setSelectedSpaceId(data[0].id);
            setIsLoading(false);
            return;
          }
        }

        // Fallback local storage space
        const saved = localStorage.getItem('parkdady_current_host_app');
        if (saved) {
          const app = JSON.parse(saved);
          if (app?.firstParking) {
            const fallbackSpace = {
              id: app.id || 'local_1',
              title: app.firstParking.name || 'Vijaya Nagar Parking Space',
              address: app.firstParking.address || 'Vijaya Nagar, Bengaluru',
              total_spaces: app.firstParking.totalSpaces || 5,
              available_spaces: 5,
              opening_time: '00:00:00',
              closing_time: '23:59:59',
              parking_images: app.firstParking.images?.coverUrl ? [{ image_url: app.firstParking.images.coverUrl }] : [],
            };
            setSpaces([fallbackSpace]);
            setSelectedSpaceId(fallbackSpace.id);
          }
        }
      } catch (err) {
        console.error('Failed to load host spaces:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadHostSpaces();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-md mx-auto min-h-screen flex flex-col items-center justify-center p-6 text-center font-[Inter,system-ui,sans-serif]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-2 stroke-[2.5]" />
        <p className="text-xs font-bold text-zinc-600">Loading Space Availability Manager...</p>
      </div>
    );
  }

  const activeSpace = spaces.find((s) => s.id === selectedSpaceId) || spaces[0];

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50/50 p-4 md:p-6 space-y-5 font-[Inter,system-ui,sans-serif] animate-fadeIn pb-28">
      {/* 1. TOP HEADER */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <Link
          href="/host/dashboard"
          className="w-9 h-9 rounded-full bg-white border border-gray-100 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
          title="Back to Dashboard"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </Link>

        <h1 className="text-base font-extrabold text-gray-900 tracking-tight flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500" /> Space Availability
        </h1>

        <div className="w-9" />
      </div>

      {/* 2. SPACE SELECTOR PILLS */}
      {spaces.length > 1 && (
        <div className="space-y-1.5">
          <span className="text-[10px] font-extrabold uppercase text-gray-400 block tracking-wider">Select Space to Manage</span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {spaces.map((sp) => (
              <button
                key={sp.id}
                onClick={() => setSelectedSpaceId(sp.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 shrink-0 border ${
                  selectedSpaceId === sp.id
                    ? 'bg-zinc-950 text-amber-400 border-zinc-950 shadow-sm'
                    : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                <Building2 className={`w-3.5 h-3.5 ${selectedSpaceId === sp.id ? 'text-amber-400' : 'text-zinc-500'}`} />
                <span>{sp.title || sp.name || 'Parking Space'}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. ACTIVE SPACE INFO HEADER CARD */}
      {activeSpace && (
        <div className="p-4 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-gray-900">{activeSpace.title}</h2>
            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/80">
              Active Space
            </span>
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{activeSpace.address || 'Bengaluru'}</span>
          </p>
        </div>
      )}

      {/* 4. HOST AVAILABILITY COMPONENT (WALK-IN BAY STEPPERS & ONLINE STATUS) */}
      {activeSpace && (
        <HostAvailabilityManager
          spaceId={activeSpace.id}
          carCapacity={Number(activeSpace.car_capacity ?? 2)}
          bikeCapacity={Number(activeSpace.bike_capacity ?? 5)}
        />
      )}
    </div>
  );
}
