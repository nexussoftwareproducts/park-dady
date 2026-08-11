'use client';

import React from 'react';
import { MapPin, Plus, Inbox } from 'lucide-react';
import Link from 'next/link';

export default function MySpotsPage() {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-zinc-950">My Parking Inventory</h1>
          <p className="text-xs text-zinc-500">Manage published parking bays & EV chargers.</p>
        </div>
        <Link
          href="/host/onboarding"
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Space
        </Link>
      </div>

      <div className="bg-white border border-zinc-200 rounded-3xl p-12 text-center space-y-3 shadow-sm">
        <Inbox className="w-8 h-8 text-zinc-400 mx-auto" />
        <h3 className="text-sm font-bold text-zinc-950">No Spaces Published Yet</h3>
        <p className="text-xs text-zinc-500 max-w-sm mx-auto">
          Add your driveway, commercial garage, or private spot to start receiving bookings.
        </p>
      </div>
    </div>
  );
}
