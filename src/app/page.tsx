'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Car, Building2, Download, ArrowRight } from 'lucide-react';
import { usePwa } from '@/pwa/pwaContext';
import SplashScreen from '@/components/common/SplashScreen';

export default function PortalPage() {
  const { isInstallable, promptInstall } = usePwa();
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {/* 1. SPLASH SCREEN COMPONENT (Auto-loads when entering site) */}
      {showSplash && (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      )}

      <div suppressHydrationWarning className="min-h-screen bg-[#FFFDF6] text-slate-900 flex flex-col justify-between p-4 sm:p-8 font-[var(--font-inter),sans-serif] relative overflow-hidden selection:bg-yellow-400 selection:text-slate-950">
        
        {/* Soft Warm Background Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-yellow-400/10 blur-[120px] rounded-full pointer-events-none" />

        {/* 2. TOP HEADER */}
        <header className="max-w-5xl mx-auto w-full flex items-center justify-between z-10 py-3 px-5 bg-white/90 backdrop-blur-md rounded-2xl border border-amber-200/70 shadow-xs">
          <div className="flex items-center gap-3">
            {/* Logo Image */}
            <Image
              src="/logo.svg"
              alt="parkdady logo"
              width={40}
              height={40}
              className="w-10 h-10 object-contain drop-shadow-xs"
              priority
            />
            <span className="font-black text-2xl tracking-tight text-slate-900 lowercase">
              park<span className="text-yellow-500 font-black">dady</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {/* PWA Install Button */}
            {isInstallable && (
              <button
                onClick={promptInstall}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-slate-950 text-xs font-black transition-all shadow-xs active:scale-95"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Install App</span>
              </button>
            )}
          </div>
        </header>

        {/* 3. MAIN HERO & WORKFLOW SELECTION */}
        <main className="max-w-4xl mx-auto w-full my-auto py-10 sm:py-14 z-10 space-y-10 text-center animate-fadeIn">
          
          {/* Main Hero Header */}
          <div className="space-y-3.5 max-w-xl mx-auto">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-tight">
              Find & Manage Parking <br />
              <span className="font-black tracking-tight text-slate-950 lowercase">
                with park<span className="text-yellow-500 font-black">dady</span>
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-md mx-auto leading-relaxed">
              Search verified parking spaces near you or list your space to start earning daily.
            </p>
          </div>

          {/* 4. DUAL WORKFLOW SELECTION CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto text-left">
            
            {/* Driver Card */}
            <Link
              href="/user-login"
              className="group p-6 sm:p-7 rounded-3xl bg-white border border-amber-200/80 hover:border-yellow-400 transition-all duration-300 shadow-xs hover:shadow-xl hover:shadow-yellow-500/10 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-5">
                {/* Top Row: Icon Container + Pure Yellow Badge */}
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-slate-950 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                    <Car className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <span className="text-[11px] font-black tracking-wide text-slate-950 bg-yellow-400 px-3 py-1 rounded-full shadow-2xs border border-yellow-500/20">
                    For Drivers
                  </span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 group-hover:text-yellow-600 transition-colors">
                    Find Parking Spot
                  </h2>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-medium">
                    Reserve verified car & bike spots and scan gate QR codes.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-black text-slate-900 pt-3 border-t border-slate-100">
                <span className="lowercase group-hover:text-yellow-600 transition-colors">open driver app</span>
                <ArrowRight className="w-4 h-4 text-yellow-500 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            {/* Host Card */}
            <Link
              href="/host/spaces"
              className="group p-6 sm:p-7 rounded-3xl bg-white border border-amber-200/80 hover:border-yellow-400 transition-all duration-300 shadow-xs hover:shadow-xl hover:shadow-yellow-500/10 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-5">
                {/* Top Row: Icon Container + Pure Yellow Badge */}
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 text-yellow-400 flex items-center justify-center group-hover:scale-105 transition-transform shadow-2xs">
                    <Building2 className="w-6 h-6 stroke-[2.2]" />
                  </div>
                  <span className="text-[11px] font-black tracking-wide text-slate-950 bg-yellow-400 px-3 py-1 rounded-full shadow-2xs border border-yellow-500/20">
                    For Hosts
                  </span>
                </div>

                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 group-hover:text-yellow-600 transition-colors">
                    List & Manage Spaces
                  </h2>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-medium">
                    List your garage or driveway, configure pricing, and track bookings.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-black text-slate-900 pt-3 border-t border-slate-100">
                <span className="lowercase group-hover:text-yellow-600 transition-colors">open host portal</span>
                <ArrowRight className="w-4 h-4 text-yellow-500 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </main>

        {/* 5. FOOTER WITH INTERNAL SEO LINKS */}
        <footer className="max-w-5xl mx-auto w-full text-center text-[11px] font-bold text-slate-500 py-4 border-t border-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>parkdady © 2026 • Smart Parking & Space Marketplace</span>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-extrabold text-slate-700">
            <Link href="/parking-near-me" className="hover:text-yellow-600 transition-colors">Parking Near Me</Link>
            <Link href="/monthly-car-parking" className="hover:text-yellow-600 transition-colors">Monthly Parking</Link>
            <Link href="/host/spaces" className="hover:text-yellow-600 transition-colors">Host Space</Link>
            <Link href="/about" className="hover:text-yellow-600 transition-colors">About</Link>
            <Link href="/contact" className="hover:text-yellow-600 transition-colors">Contact Us</Link>
            <Link href="/faq" className="hover:text-yellow-600 transition-colors">FAQ</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
