'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Loader2, ArrowRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function UserLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setErrorMsg('');

    if (!supabase) {
      setErrorMsg('Supabase authentication is not initialized. Please check credentials.');
      setIsLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setErrorMsg(error.message);
      setIsLoading(false);
    }
  };

  return (
    <div suppressHydrationWarning className="min-h-screen bg-white text-zinc-950 flex flex-col justify-between p-6 sm:p-10 font-[var(--font-noto-sans),Inter,sans-serif]">

      {/* 1. BRAND HEADER */}
      <header className="max-w-md mx-auto w-full flex items-center justify-start py-2">
        <Link href="/" className="group">
          <span className="font-black text-2xl tracking-tight text-zinc-950 lowercase">
            park<span className="text-amber-500">dady</span>
          </span>
        </Link>
      </header>

      {/* 2. CUSTOM PARKDADY GRAPHIC IMAGE (Seamless on White, No Borders) */}
      <main className="max-w-md w-full mx-auto my-auto py-4 space-y-6 text-center animate-fadeIn">
        <div className="relative w-full aspect-[4/3] max-w-[340px] mx-auto overflow-hidden">
          <Image
            src="/images/parkdady_login_web.png"
            alt="ParkDady Smart Parking Graphic"
            fill
            sizes="(max-width: 768px) 100vw, 340px"
            className="object-contain"
            priority
          />

        </div>

        {/* Wording */}
        <div className="space-y-1.5 max-w-xs mx-auto">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-zinc-950">
            Find Nearby Parking
          </h1>
          <p className="text-sm text-zinc-500 font-medium">
            Reserve verified spots in seconds.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold text-left"
          >
            {errorMsg}
          </div>
        )}

        {/* Brand Yellow Google Login Button */}
        <div className="pt-2">
          <button
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full py-4 px-6 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-zinc-950 font-black text-sm sm:text-base flex items-center justify-center gap-3 shadow-md hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 group cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
            ) : (
              <>
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#09090B"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#09090B"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.27v3.15C3.25 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#09090B"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.27C.46 8.2.01 10.04.01 12c0 1.96.45 3.8 1.26 5.42l4.01-3.15z"
                  />
                  <path
                    fill="#09090B"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.58l4.01 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>Continue with Google</span>
                <ArrowRight className="w-4 h-4 text-zinc-950 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>

        {/* Security Badge */}
        <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-zinc-400 pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Protected by Supabase Auth</span>
        </div>
      </main>
    </div>
  );
}
