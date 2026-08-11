import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Calendar, ShieldCheck, ArrowRight, CheckCircle2, Building, Car } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Monthly Paid Car Parking Near Me | Rent Covered Garage Spots',
  description:
    'Find long-term monthly paid car & bike parking near you with parkdady. Secure covered garage & residential driveway rentals with guaranteed reserved space.',
  keywords: [
    'monthly paid car parking near me',
    'covered car parking near me',
    'monthly car parking rental',
    'rent garage space',
    'parkdady monthly parking',
    'park dady',
  ],
  alternates: {
    canonical: 'https://www.parkdady.com/monthly-car-parking',
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemPage",
      "@id": "https://www.parkdady.com/monthly-car-parking/#webpage",
      url: "https://www.parkdady.com/monthly-car-parking",
      name: "Monthly Paid Car Parking Near Me | parkdady",
      description: "Rent secure covered car parking & residential driveways on a monthly basis.",
      isPartOf: {
        "@id": "https://www.parkdady.com/#website",
      },
    },
    {
      "@type": "Service",
      name: "parkdady Monthly Parking Subscription",
      serviceType: "Monthly Vehicle Parking Rental",
      provider: {
        "@id": "https://www.parkdady.com/#organization",
      },
      offers: {
        "@type": "Offer",
        priceCurrency: "INR",
        price: "2500",
        priceValidUntil: "2027-12-31",
        availability: "https://schema.org/InStock",
      },
    },
  ],
};

export default function MonthlyCarParkingPage() {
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
            <span className="hidden sm:inline">Explore Monthly Rentals</span>
            <span className="sm:hidden">Explore</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        {/* Hero Section */}
        <main className="max-w-4xl mx-auto w-full my-auto py-10 sm:py-14 z-10 space-y-10 text-center">
          <div className="space-y-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-100 border border-yellow-300 text-yellow-900 text-xs font-extrabold">
              <Calendar className="w-3.5 h-3.5 text-yellow-600" />
              <span>Monthly Subscription Parking</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950 leading-tight">
              Monthly Paid Car Parking <br />
              <span className="text-yellow-500">Covered & Reserved</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-lg mx-auto leading-relaxed">
              Rent dedicated covered garage & driveway spots near your home or workplace. Fixed monthly pricing starting from ₹2,500/month with zero hassle.
            </p>
          </div>

          {/* Monthly Features Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto text-left">
            <div className="p-6 rounded-3xl bg-white border border-amber-200/80 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-slate-950 flex items-center justify-center font-bold">
                <Car className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Covered Residential Garage</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Protect your vehicle from weather & dust. Dedicated access key/QR card for 24/7 entry.
              </p>
              <div className="flex items-center justify-between text-xs font-black text-slate-900 pt-2 border-t border-slate-100">
                <span>From ₹2,500 / month</span>
                <Link href="/user-login" className="text-yellow-600 hover:underline">Reserve Spot &rarr;</Link>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-amber-200/80 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-950 text-yellow-400 flex items-center justify-center font-bold">
                <Building className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Commercial & Apartment Lots</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Reserved monthly slots near IT parks and metro stations for daily office commuters.
              </p>
              <div className="flex items-center justify-between text-xs font-black text-slate-900 pt-2 border-t border-slate-100">
                <span>From ₹3,000 / month</span>
                <Link href="/user-login" className="text-yellow-600 hover:underline">Reserve Spot &rarr;</Link>
              </div>
            </div>
          </div>

          {/* Guarantees */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs font-bold text-slate-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Guaranteed Reserved Slot</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Verified Space Hosts</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Flexible Monthly Renewal</span>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-5xl mx-auto w-full text-center text-[11px] font-bold text-slate-400 py-3 border-t border-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>parkdady © 2026 • Monthly Paid Car Parking</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-700">Home</Link>
            <Link href="/parking-near-me" className="hover:text-slate-700">Parking Near Me</Link>
            <Link href="/about" className="hover:text-slate-700">About</Link>
            <Link href="/contact" className="hover:text-slate-700">Contact</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
