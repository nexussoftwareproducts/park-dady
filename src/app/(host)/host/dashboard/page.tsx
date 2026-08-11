'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Car, 
  DollarSign, 
  QrCode, 
  Phone, 
  Plus, 
  ChevronRight, 
  Power,
  CalendarCheck,
  TrendingUp,
  Sparkles
} from 'lucide-react';

export default function HostDashboardPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isLive, setIsLive] = useState(true);
  const [isApproved, setIsApproved] = useState<boolean | null>(null);

  useEffect(() => {
    setIsMounted(true);
    try {
      const saved = localStorage.getItem('parkdady_current_host_app');
      if (saved) {
        const app = JSON.parse(saved);
        if (app && app.status === 'approved') {
          setIsApproved(true);
          return;
        }
      }
    } catch {}
    router.replace('/host/onboarding');
    setIsApproved(false);
  }, [router]);

  if (!isMounted || isApproved === null || isApproved === false) {
    return (
      <div suppressHydrationWarning className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center font-[Inter,system-ui,sans-serif]">
        <div className="w-8 h-8 border-3 border-zinc-950 border-t-transparent rounded-full animate-spin mb-3" />
        <span className="text-xs font-bold text-zinc-600">Verifying Host Approval Status...</span>
      </div>
    );
  }

  const activeBookings = [
    {
      id: 'BK-9821',
      driver: 'Rahul Sharma',
      vehicle: 'KA-05-MN-4321',
      slot: '2:00 PM – 6:00 PM',
      phone: '+919876543210',
      amount: '₹160',
      status: 'Active Now',
    },
    {
      id: 'BK-9825',
      driver: 'Amit Patel',
      vehicle: 'KA-51-EF-8899',
      slot: 'Tomorrow, 9:00 AM – 12:00 PM',
      phone: '+919845012345',
      amount: '₹120',
      status: 'Upcoming',
    },
  ];

  return (
    <div suppressHydrationWarning className="p-4 font-[Inter,system-ui,sans-serif] animate-fadeIn pb-24 space-y-5 max-w-md mx-auto">
      {/* 1. HEADER: NAME & LIVE TOGGLE */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Sangamesh 👋</h1>
          <p className="text-xs text-gray-400">Bengaluru • 4.9 ★</p>
        </div>

        <button
          onClick={() => setIsLive(!isLive)}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
            isLive 
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/60' 
              : 'bg-gray-100 text-gray-500'
          }`}
        >
          <Power className="w-3 h-3 text-emerald-600" />
          {isLive ? 'Live' : 'Paused'}
        </button>
      </div>

      {/* 2. TODAY & OCCUPANCY METRICS CARDS */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Today</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">₹480</p>
          <span className="text-[10px] font-semibold text-emerald-600 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> +18%
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Occupancy</span>
            <Car className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">2 / 3</p>
          <span className="text-[10px] text-gray-400 font-medium">Spots filled</span>
        </div>
      </div>

      {/* 3. QUICK ACTIONS (3 HERO CARDS) */}
      <div className="grid grid-cols-3 gap-2">
        <Link
          href="/host/scanner"
          className="p-3 rounded-2xl bg-gray-900 text-white text-center space-y-1 active:scale-95 transition-all shadow-sm"
        >
          <QrCode className="w-5 h-5 mx-auto text-yellow-400" />
          <p className="text-[11px] font-bold">Scan QR</p>
        </Link>

        <Link
          href="/host/spaces/add"
          className="p-3 rounded-2xl bg-yellow-400 text-gray-900 text-center space-y-1 active:scale-95 transition-all shadow-sm"
        >
          <Plus className="w-5 h-5 mx-auto text-gray-900" />
          <p className="text-[11px] font-bold">Add Space</p>
        </Link>

        <Link
          href="/host/availability"
          className="p-3 rounded-2xl bg-white border border-gray-100 text-gray-900 text-center space-y-1 active:scale-95 transition-all shadow-sm"
        >
          <Sparkles className="w-5 h-5 mx-auto text-amber-500" />
          <p className="text-[11px] font-bold">Availability</p>
        </Link>
      </div>

      {/* 4. ACTIVE & UPCOMING BOOKINGS FEED (NO SPACES CARD HERE) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">Active & Upcoming Bookings</span>
          <Link href="/host/bookings" className="text-gray-500 hover:text-gray-900 flex items-center gap-0.5 font-semibold">
            All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="space-y-3">
          {activeBookings.map((b) => (
            <div key={b.id} className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-gray-900">{b.driver}</h3>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      b.status === 'Active Now' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-mono">{b.vehicle}</p>
                </div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {b.amount}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-gray-50 text-xs text-gray-500">
                <span className="flex items-center gap-1 text-[11px]">
                  <CalendarCheck className="w-3.5 h-3.5 text-gray-400" /> {b.slot}
                </span>
                <a href={`tel:${b.phone}`} className="px-3 py-1 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-600" /> Call
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
