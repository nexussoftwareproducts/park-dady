import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, ShieldCheck, Search, Car, Bike, ArrowRight, CheckCircle2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Car & Bike Parking Near Me | Find & Book Paid Parking',
  description:
    'Find hourly and daily verified car & bike parking near you with parkdady. Instant gate QR access, transparent pricing, and guaranteed safe parking spots.',
  keywords: [
    'car parking near me',
    'paid parking near me',
    'bike parking near me',
    'parking near me bangalore',
    'verified parking spots',
    'parkdady',
    'park dady',
  ],
  alternates: {
    canonical: 'https://www.parkdady.com/parking-near-me',
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemPage",
      "@id": "https://www.parkdady.com/parking-near-me/#webpage",
      url: "https://www.parkdady.com/parking-near-me",
      name: "Car & Bike Parking Near Me | parkdady",
      description: "Search verified hourly and daily parking spaces near your location.",
      isPartOf: {
        "@id": "https://www.parkdady.com/#website",
      },
    },
    {
      "@type": "ParkingFacility",
      name: "parkdady Smart Parking Network",
      description: "Verified hourly, daily, and monthly car & bike parking network across India.",
      provider: {
        "@id": "https://www.parkdady.com/#organization",
      },
    },
  ],
};

export default function ParkingNearMePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen bg-[#FFFDF6] text-slate-900 flex flex-col justify-between p-4 sm:p-8 font-[var(--font-inter),sans-serif] relative overflow-hidden">
        
        {/* Ambient Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-yellow-400/10 blur-[120px] rounded-full pointer-events-none" />

        {/* Header */}
        <header className="max-w-5xl mx-auto w-full flex items-center justify-between z-10 py-3 px-5 bg-white/90 backdrop-blur-md rounded-2xl border border-amber-200/70 shadow-xs">
          <Link href="/" className="flex items-center gap-3">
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
          </Link>

          <Link
            href="/user-login"
            className="flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-slate-950 text-xs font-black transition-all shadow-xs shrink-0"
          >
            <span className="hidden sm:inline">Find Spot Now</span>
            <span className="sm:hidden">Find Spot</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        {/* Hero Section */}
        <main className="max-w-4xl mx-auto w-full my-auto py-10 sm:py-14 z-10 space-y-10 text-center">
          <div className="space-y-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-100 border border-yellow-300 text-yellow-900 text-xs font-extrabold">
              <MapPin className="w-3.5 h-3.5 text-yellow-600" />
              <span>Real-Time Parking Discovery</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-tight">
              Car & Bike Parking Near You <br />
              <span className="text-yellow-500">Verified & Instant</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-lg mx-auto leading-relaxed">
              Stop circling the block. Search 600+ verified car & bike spots in your city with real-time gate QR entry and transparent pricing.
            </p>
          </div>

          {/* Interactive Quick Search Action Box */}
          <div className="max-w-xl mx-auto p-4 sm:p-6 rounded-3xl bg-white border border-amber-200/90 shadow-md text-left space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Search className="w-4 h-4 text-yellow-500" />
              <span>Search Available Parking Near Your Area</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/user-login"
                className="flex items-center gap-3 p-4 rounded-2xl bg-[#FFFDF0] border border-amber-200/80 hover:border-yellow-400 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center font-bold">
                  <Car className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900 group-hover:text-yellow-600">Car Parking</div>
                  <div className="text-[11px] text-slate-500">Hourly & Daily</div>
                </div>
              </Link>

              <Link
                href="/user-login"
                className="flex items-center gap-3 p-4 rounded-2xl bg-[#FFFDF0] border border-amber-200/80 hover:border-yellow-400 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center font-bold">
                  <Bike className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900 group-hover:text-yellow-600">Bike Parking</div>
                  <div className="text-[11px] text-slate-500">2-Wheeler Spots</div>
                </div>
              </Link>
            </div>
          </div>

          {/* Benefits Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto text-left pt-4">
            <div className="p-5 rounded-2xl bg-white border border-amber-200/60 shadow-2xs space-y-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-sm text-slate-900">100% Verified Hosts</h3>
              <p className="text-xs text-slate-500 leading-relaxed">All driveways, lots, and garages undergo physical verification.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-amber-200/60 shadow-2xs space-y-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-sm text-slate-900">Instant Gate QR Access</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Scan & park without waiting for manual attendant tickets.</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-amber-200/60 shadow-2xs space-y-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-extrabold text-sm text-slate-900">No Hidden Surge Fees</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Clear hourly rates starting from ₹20/hr with instant digital receipts.</p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-5xl mx-auto w-full text-center text-[11px] font-bold text-slate-400 py-3 border-t border-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>parkdady © 2026 • Car & Bike Parking Near Me</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-700">Home</Link>
            <Link href="/monthly-car-parking" className="hover:text-slate-700">Monthly Parking</Link>
            <Link href="/about" className="hover:text-slate-700">About</Link>
            <Link href="/contact" className="hover:text-slate-700">Contact</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
