'use client';

import React, { useState } from 'react';
import { User, Download, Car, Shield, MapPin, Phone, Edit3, CheckCircle2 } from 'lucide-react';
import { usePwa } from '@/pwa/pwaContext';
import { useUserProfile } from '@/features/user/hooks/useUserProfile';
import { FastOnboardingModal } from '@/features/user/components/FastOnboardingModal';
import Link from 'next/link';

export default function ProfilePage() {
  const { isInstallable, promptInstall } = usePwa();
  const { profile, saveProfile } = useUserProfile();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="max-w-md mx-auto space-y-6 animate-fadeIn py-4">
      {/* Driver Card */}
      <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm text-center space-y-4 relative overflow-hidden">
        <div className="w-20 h-20 rounded-full bg-yellow-400 text-zinc-950 font-black text-3xl flex items-center justify-center mx-auto shadow-md border-4 border-white">
          {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : 'D'}
        </div>

        <div>
          <h1 className="text-xl font-black text-zinc-950">
            {profile.fullName || 'Driver Account'}
          </h1>
          <p className="text-xs font-semibold text-zinc-500 flex items-center justify-center gap-1 mt-0.5">
            <Phone className="w-3 h-3" />
            {profile.phone || 'No phone added'}
          </p>
        </div>

        {profile.address && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <MapPin className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span>{profile.address}</span>
          </div>
        )}

        <button
          onClick={() => setIsEditing(true)}
          className="w-full py-2.5 px-4 rounded-2xl bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-950 text-xs font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          <Edit3 className="w-3.5 h-3.5 text-amber-500" />
          <span>Edit Profile & Phone</span>
        </button>
      </div>

      {/* Navigation Options */}
      <div className="bg-white border border-zinc-200 rounded-3xl p-4 shadow-sm space-y-1 text-xs font-bold text-zinc-900">
        <Link href="/garage" className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-zinc-50 transition-colors">
          <span className="flex items-center gap-2.5">
            <Car className="w-4 h-4 text-amber-500" /> My Vehicle Garage
          </span>
          <span className="text-zinc-400">→</span>
        </Link>

        <Link href="/bookings" className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-zinc-50 transition-colors">
          <span className="flex items-center gap-2.5">
            <Shield className="w-4 h-4 text-emerald-600" /> Reservation History
          </span>
          <span className="text-zinc-400">→</span>
        </Link>

        {isInstallable && (
          <button
            onClick={promptInstall}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-yellow-400 text-zinc-950 hover:bg-yellow-500 transition-colors font-black mt-2"
          >
            <span className="flex items-center gap-2.5">
              <Download className="w-4 h-4" /> Install Park Dady PWA
            </span>
            <span>↓</span>
          </button>
        )}
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <FastOnboardingModal
          initialProfile={profile}
          onSave={(updated) => saveProfile(updated)}
          onClose={() => setIsEditing(false)}
        />
      )}
    </div>
  );
}
