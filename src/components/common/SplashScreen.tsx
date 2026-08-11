'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

interface SplashScreenProps {
  onFinish?: () => void;
  autoDismissMs?: number;
}

export default function SplashScreen({ onFinish, autoDismissMs = 800 }: SplashScreenProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / autoDismissMs) * 100));
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(interval);
        setIsFadingOut(true);
        setTimeout(() => {
          if (onFinish) onFinish();
        }, 200);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [autoDismissMs, onFinish]);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      if (onFinish) onFinish();
    }, 150);
  };

  if (!isMounted) return null;

  return (
    <div
      suppressHydrationWarning
      onClick={handleSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-6 sm:p-8 bg-[#FFFDF6] text-slate-900 transition-opacity duration-300 cursor-pointer select-none overflow-hidden ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top Bar with Skip */}
      <div suppressHydrationWarning className="w-full max-w-lg flex justify-end z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="text-xs font-black text-slate-500 hover:text-slate-950 transition-all px-3.5 py-1 rounded-full bg-white border border-slate-200 shadow-2xs active:scale-95"
        >
          Skip
        </button>
      </div>

      {/* Main Centered Minimal Branding */}
      <div suppressHydrationWarning className="flex flex-col items-center justify-center space-y-6 my-auto z-10 animate-logoScale">
        {/* Central Logo Image directly */}
        <Image
          src="/logo.svg"
          alt="parkdady logo"
          width={140}
          height={140}
          priority
          className="w-28 h-28 sm:w-36 sm:h-36 object-contain rounded-3xl shadow-xl"
        />

        {/* Brand Title & Tagline */}
        <div suppressHydrationWarning className="text-center space-y-1.5">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 lowercase">
            park<span className="text-yellow-500 font-black">dady</span>
          </h1>
          <p className="text-xs font-extrabold text-slate-400 tracking-widest uppercase">
            Smart Parking Marketplace
          </p>
        </div>
      </div>

      {/* Bottom Minimal Fast Progress Line */}
      <div suppressHydrationWarning className="w-full max-w-xs space-y-2 text-center mb-6 z-10">
        <div suppressHydrationWarning className="w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
          <div
            suppressHydrationWarning
            className="bg-yellow-400 h-full rounded-full transition-all duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
