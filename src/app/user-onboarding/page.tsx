'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Phone, ArrowRight } from 'lucide-react';
import { useUserProfile } from '@/features/user/hooks/useUserProfile';
import Link from 'next/link';

export default function UserOnboardingPage() {
  const router = useRouter();
  const { profile, isLoaded: profileLoaded, saveProfile } = useUserProfile();

  const [fullName, setFullName] = useState(profile.fullName || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [validationError, setValidationError] = useState('');


  // Require Google Login first: if user is not logged in, redirect to /user-login
  React.useEffect(() => {
    if (profileLoaded) {
      const isLoggedIn = Boolean(profile.fullName || profile.email || (profile.id && profile.id !== 'usr_guest'));
      if (!isLoggedIn) {
        router.push('/user-login');
      }
    }
  }, [profileLoaded, profile, router]);

  // Pre-fill name and phone from profile when loaded
  React.useEffect(() => {
    if (profile.fullName && !fullName) {
      setFullName(profile.fullName);
    }
  }, [profile.fullName]);

  // Clean phone input to keep only 10 digits if existing profile has +91
  React.useEffect(() => {
    if (profile.phone && !phone) {
      const cleanDigits = profile.phone.replace(/\D/g, '').slice(-10);
      setPhone(cleanDigits);
    }
  }, [profile.phone]);





  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setValidationError('Please enter your full name');
      return;
    }
    const cleanDigits = phone.replace(/\D/g, '');
    if (cleanDigits.length !== 10) {
      setValidationError('Please enter a valid 10-digit mobile number');
      return;
    }
    setValidationError('');

    await saveProfile({
      fullName: fullName.trim(),
      phone: `+91 ${cleanDigits}`,
      isProfileComplete: true,
    });

    router.push('/explore');
  };

  return (
    <div suppressHydrationWarning className="min-h-screen bg-white text-gray-950 flex flex-col justify-between p-6 sm:p-12 font-[var(--font-noto-sans),Inter,sans-serif]">

      {/* Brand Header */}
      <header className="max-w-md mx-auto w-full flex items-center justify-between py-2">
        <Link href="/" className="group">
          <span className="font-black text-2xl tracking-tight text-gray-950 lowercase">
            park<span className="text-amber-500">dady</span>
          </span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="max-w-md w-full mx-auto my-auto py-6 space-y-8 animate-fadeIn">
        <form onSubmit={handleFormSubmit} className="space-y-6 animate-fadeIn">
          <div className="space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-black text-gray-950 tracking-tight">
              Your Profile
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              Enter your name and mobile number to continue.
            </p>
          </div>

          {validationError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              {validationError}
            </div>
          )}

          <div className="space-y-4">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase text-gray-600 tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-4 top-4 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-bold text-gray-950 placeholder:text-gray-400 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            {/* Mobile Number with Minimal Fixed +91 Prefix */}
            <div className="space-y-1.5">
              <label className="text-xs font-black uppercase text-gray-600 tracking-wider">
                Mobile Number
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-sm font-bold text-gray-950 select-none pointer-events-none">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-13 pr-4 py-3.5 text-sm font-bold text-gray-950 placeholder:text-gray-400 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

          </div>

          {/* Brand Yellow Continue Button */}
          <button
            type="submit"
            className="w-full py-4 px-6 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-gray-950 font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-[0.98] group cursor-pointer"
          >
            <span>Continue to App</span>
            <ArrowRight className="w-4 h-4 text-gray-950 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </main>
    </div>
  );
}

