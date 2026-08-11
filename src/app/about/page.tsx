import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ShieldCheck, Award, Users, Car, Building2 } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us — Smart Parking Marketplace | parkdady',
  description:
    'Learn about parkdady — urban India’s leading smart parking & space marketplace connecting drivers with verified hosts to make city parking effortless.',
  keywords: ['about parkdady', 'parkdady mission', 'park dady company', 'smart parking marketplace'],
  alternates: {
    canonical: 'https://www.parkdady.com/about',
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": "https://www.parkdady.com/about/#webpage",
      url: "https://www.parkdady.com/about",
      name: "About Us | parkdady",
      description: "Learn about parkdady's mission to eliminate urban parking stress.",
      isPartOf: {
        "@id": "https://www.parkdady.com/#website",
      },
    },
  ],
};

export default function AboutPage() {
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
            href="/"
            className="text-xs font-black text-slate-700 hover:text-slate-950 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-white border border-amber-200/80 shadow-2xs shrink-0"
          >
            Home
          </Link>
        </header>

        {/* About Content */}
        <main className="max-w-4xl mx-auto w-full my-auto py-10 sm:py-14 z-10 space-y-10">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-100 border border-yellow-300 text-yellow-900 text-xs font-extrabold">
              <Award className="w-3.5 h-3.5 text-yellow-600" />
              <span>Pioneering Urban Parking</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Eliminating Parking Stress with <span className="text-yellow-500">parkdady</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              parkdady was created to transform unused driveways, residential garages, and commercial lots into verified parking spots for everyday drivers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
            <div className="p-7 rounded-3xl bg-white border border-amber-200/90 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center font-bold">
                <Car className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">For Drivers</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Find verified car and bike spots near your destination. Gate QR code entry, transparent pricing, and zero search anxiety.
              </p>
            </div>

            <div className="p-7 rounded-3xl bg-white border border-amber-200/90 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-slate-950 text-yellow-400 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">For Space Hosts</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Monetize your empty driveway, vacant lot, or garage. Set custom hourly/monthly pricing and earn daily payouts.
              </p>
            </div>
          </div>

          {/* Core Values */}
          <div className="p-8 rounded-3xl bg-white border border-amber-200/90 shadow-xs text-center space-y-4">
            <h2 className="text-2xl font-extrabold text-slate-900">The Verified Host Guarantee</h2>
            <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
              Every parking spot on parkdady undergo strict physical verification. We check location accuracy, security access, gate dimensions, and host identity so you can park with complete peace of mind.
            </p>
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-5xl mx-auto w-full text-center text-[11px] font-bold text-slate-400 py-3 border-t border-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>parkdady © 2026 • About Us</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-700">Home</Link>
            <Link href="/contact" className="hover:text-slate-700">Contact</Link>
            <Link href="/faq" className="hover:text-slate-700">FAQ</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
