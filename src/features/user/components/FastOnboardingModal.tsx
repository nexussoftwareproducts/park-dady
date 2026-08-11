'use client';

import React, { useState } from 'react';
import { User, Phone, MapPin, Navigation, Sparkles, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useUserLocation } from '../hooks/useUserLocation';
import { UserProfile } from '../types/user';

interface FastOnboardingModalProps {
  initialProfile: UserProfile;
  onSave: (updatedProfile: Partial<UserProfile>) => void;
  onClose: () => void;
}

export function FastOnboardingModal({
  initialProfile,
  onSave,
  onClose,
}: FastOnboardingModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [fullName, setFullName] = useState(initialProfile.fullName || '');
  const [phone, setPhone] = useState(initialProfile.phone || '');
  const [validationError, setValidationError] = useState('');

  const { isLocating, error: locationError, requestRealLocation } = useUserLocation();

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setValidationError('Please enter your full name');
      return;
    }
    if (!phone.trim() || phone.trim().length < 8) {
      setValidationError('Please enter a valid mobile phone number');
      return;
    }
    setValidationError('');
    setStep(2);
  };

  const handleGrantLocation = async () => {
    try {
      const loc = await requestRealLocation();
      onSave({
        fullName: fullName.trim(),
        phone: phone.trim(),
        lat: loc.lat,
        lng: loc.lng,
        address: loc.address,
        locationGranted: true,
        isProfileComplete: true,
      });
      onClose();
    } catch (err) {
      // If permission denied or error, allow proceeding with approximate/fallback location
      onSave({
        fullName: fullName.trim(),
        phone: phone.trim(),
        locationGranted: false,
        isProfileComplete: true,
      });
      onClose();
    }
  };

  const handleSkipLocation = () => {
    onSave({
      fullName: fullName.trim(),
      phone: phone.trim(),
      isProfileComplete: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl border border-zinc-200/80 space-y-6 relative overflow-hidden">
        {/* Decorative Top Pill */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[11px] font-extrabold text-amber-900">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>driver onboarding</span>
          </div>
          <span className="text-xs font-bold text-zinc-400">
            Step {step} of 2
          </span>
        </div>

        {/* STEP 1: NAME & PHONE */}
        {step === 1 && (
          <form onSubmit={handleStep1Submit} className="space-y-5 animate-fadeIn">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-black text-zinc-950 tracking-tight">
                Welcome to park<span className="text-amber-500">dady</span>
              </h2>
              <p className="text-xs text-zinc-500 font-medium leading-relaxed">
                Enter your details to create your driver profile and start reserving parking spots instantly.
              </p>
            </div>

            {validationError && (
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {validationError}
              </div>
            )}

            <div className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-[11px] font-black uppercase text-zinc-600 tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Johnson"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl pl-10 pr-4 py-3 text-xs font-bold text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-1">
                <label className="text-[11px] font-black uppercase text-zinc-600 tracking-wider">
                  Mobile Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-3.5 text-zinc-400" />
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl pl-10 pr-4 py-3 text-xs font-bold text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98]"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </form>
        )}

        {/* STEP 2: PRECISE GPS LOCATION */}
        {step === 2 && (
          <div className="space-y-6 animate-fadeIn text-center">
            <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
              {isLocating ? (
                <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
              ) : (
                <Navigation className="w-8 h-8 stroke-[2.2]" />
              )}
            </div>

            <div className="space-y-2 max-w-xs mx-auto">
              <h2 className="text-xl font-black text-zinc-950 tracking-tight">
                Access Precise Location
              </h2>
              <p className="text-xs text-zinc-500 font-medium leading-relaxed">
                Allow ParkDady to detect your real GPS location to find available parking spots right around you.
              </p>
            </div>

            {locationError && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                {locationError}. You can still search manually.
              </div>
            )}

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleGrantLocation}
                disabled={isLocating}
                className="w-full py-3.5 px-6 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-zinc-950 font-black text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {isLocating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Detecting Precise GPS Location...</span>
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 fill-zinc-950" />
                    <span>Allow Precise Location</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSkipLocation}
                className="w-full py-2.5 px-4 text-xs font-bold text-zinc-400 hover:text-zinc-900 transition-colors"
              >
                Skip for now
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-zinc-400 border-t border-zinc-100 pt-4">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Location data is used solely for parking spot search</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
