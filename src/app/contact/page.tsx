import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Us — Customer Support & Inquiries | parkdady',
  description:
    'Get in touch with parkdady customer support for driver bookings, host onboarding, corporate parking solutions, or partner inquiries.',
  keywords: ['contact parkdady', 'parkdady support', 'park dady contact', 'parkdady help'],
  alternates: {
    canonical: 'https://www.parkdady.com/contact',
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": "https://www.parkdady.com/contact/#webpage",
      url: "https://www.parkdady.com/contact",
      name: "Contact Us | parkdady",
      description: "Contact parkdady customer support for drivers and space hosts.",
      isPartOf: {
        "@id": "https://www.parkdady.com/#website",
      },
    },
  ],
};

export default function ContactPage() {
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

        {/* Contact Content */}
        <main className="max-w-4xl mx-auto w-full my-auto py-10 sm:py-14 z-10 space-y-10">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-yellow-100 border border-yellow-300 text-yellow-900 text-xs font-extrabold">
              <MessageSquare className="w-3.5 h-3.5 text-yellow-600" />
              <span>We Are Here to Help</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-950">
              Contact <span className="text-yellow-500">parkdady</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              Have questions about booking a spot, listing your garage, or technical support? Our team is available 24/7.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {/* Contact Details Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-amber-200/90 shadow-sm space-y-6">
              <h2 className="text-xl font-extrabold text-slate-900">Get in Touch</h2>

              <div className="space-y-4 text-xs font-medium text-slate-600">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center font-bold shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900">Email Support</div>
                    <a href="mailto:support@parkdady.com" className="text-yellow-600 hover:underline">support@parkdady.com</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center font-bold shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900">Customer Helpline</div>
                    <div>+91 (800) 000-PARK (7275)</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center font-bold shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900">Head Office</div>
                    <div>parkdady Technologies, Banashankari, Bengaluru, Karnataka, India</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <form className="p-6 sm:p-8 rounded-3xl bg-white border border-amber-200/90 shadow-sm space-y-4">
              <h2 className="text-xl font-extrabold text-slate-900">Send Us a Message</h2>

              <div className="space-y-1 text-left">
                <label className="text-xs font-extrabold text-slate-700">Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-yellow-400 text-xs font-medium"
                  required
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-xs font-extrabold text-slate-700">Email Address</label>
                <input
                  type="email"
                  placeholder="name@domain.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-yellow-400 text-xs font-medium"
                  required
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-xs font-extrabold text-slate-700">Message</label>
                <textarea
                  rows={4}
                  placeholder="How can we help you?"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-yellow-400 text-xs font-medium resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-black text-xs transition-all shadow-xs"
              >
                <Send className="w-4 h-4" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-5xl mx-auto w-full text-center text-[11px] font-bold text-slate-400 py-3 border-t border-amber-200/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>parkdady © 2026 • Customer Support</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-700">Home</Link>
            <Link href="/about" className="hover:text-slate-700">About</Link>
            <Link href="/faq" className="hover:text-slate-700">FAQ</Link>
          </div>
        </footer>
      </div>
    </>
  );
}
