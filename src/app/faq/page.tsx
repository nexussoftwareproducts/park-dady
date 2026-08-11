import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { HelpCircle, ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'FAQ — Frequently Asked Questions | parkdady',
  description:
    'Got questions about parkdady? Learn how drivers book parking spots, how space hosts list garages, gate QR access, and payout schedules.',
  keywords: ['parkdady faq', 'parkdady help', 'park dady questions', 'how parkdady works'],
  alternates: {
    canonical: 'https://www.parkdady.com/faq',
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      "@id": "https://www.parkdady.com/faq/#webpage",
      url: "https://www.parkdady.com/faq",
      name: "Frequently Asked Questions | parkdady",
      isPartOf: {
        "@id": "https://www.parkdady.com/#website",
      },
      mainEntity: [
        {
          "@type": "Question",
          name: "How do I find and book a parking spot on parkdady?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Open the parkdady Driver App or website, enter your location, select your vehicle type (car or bike), choose an hourly or monthly spot, and complete instant reservation.",
          },
        },
        {
          "@type": "Question",
          name: "How do I list my driveway or garage as a Host?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Go to Host Portal, fill in basic space details, set your hourly/monthly pricing, upload verification photos, and publish your space to start earning daily income.",
          },
        },
        {
          "@type": "Question",
          name: "Are the parking spots verified?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes! Every host profile and parking space on parkdady undergoes physical verification to guarantee security and location accuracy.",
          },
        },
        {
          "@type": "Question",
          name: "What happens if I need to cancel my reservation?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You can cancel free of charge up to 30 minutes before your reserved start time directly from your active ticket screen.",
          },
        },
      ],
    },
  ],
};

export default function FAQPage() {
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

        {/* FAQ Content */}
        <main className="max-w-3xl mx-auto w-full my-auto py-10 sm:py-14 z-10 space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-100 border border-yellow-300 text-yellow-900 text-xs font-extrabold">
              <HelpCircle className="w-3.5 h-3.5 text-yellow-600" />
              <span>Got Questions?</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Frequently Asked <span className="text-yellow-500">Questions</span>
            </h1>
          </div>

          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-white border border-amber-200/80 shadow-2xs space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-yellow-500" />
                How do I find and book a parking spot on parkdady?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                Open the parkdady Driver App or website, enter your location, select your vehicle type (car or bike), choose an hourly or monthly spot, and complete instant reservation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-amber-200/80 shadow-2xs space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-yellow-500" />
                How do I list my driveway or garage as a Host?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                Go to Host Portal, fill in basic space details, set your hourly/monthly pricing, upload verification photos, and publish your space to start earning daily income.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-amber-200/80 shadow-2xs space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-yellow-500" />
                Are the parking spots verified?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                Yes! Every host profile and parking space on parkdady undergoes physical verification to guarantee security and location accuracy.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-amber-200/80 shadow-2xs space-y-2">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-yellow-500" />
                What happens if I need to cancel my reservation?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed pl-6">
                You can cancel free of charge up to 30 minutes before your reserved start time directly from your active ticket screen.
              </p>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-5xl mx-auto w-full text-center text-[11px] font-bold text-slate-400 py-3 border-t border-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>parkdady © 2026 • Help & FAQ</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-700">Home</Link>
            <Link href="/about" className="hover:text-slate-700">About</Link>
            <Link href="/contact" className="hover:text-slate-700">Contact</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
