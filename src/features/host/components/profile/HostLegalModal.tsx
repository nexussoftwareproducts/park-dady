'use client';

import React from 'react';
import { X, ShieldCheck, FileText, Lock } from 'lucide-react';

interface HostLegalModalProps {
  type: 'terms' | 'privacy' | 'protection' | null;
  onClose: () => void;
}

export const HostLegalModal: React.FC<HostLegalModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  const contentMap = {
    terms: {
      title: 'Host Terms of Service',
      icon: FileText,
      iconColor: 'bg-blue-50 text-blue-600',
      paragraphs: [
        'Welcome to the ParkDady Host Partner Network. By registering your parking space, you agree to provide accurate location details, pricing, and availability schedules.',
        'Hosts retain full ownership of their private parking property and may set custom hourly or daily rates.',
        'ParkDady handles driver payment processing securely via Razorpay/UPI and remits host payouts directly into your registered bank account.',
      ],
    },
    privacy: {
      title: 'Privacy & Data Policy',
      icon: Lock,
      iconColor: 'bg-purple-50 text-purple-600',
      paragraphs: [
        'Your personal data, government identity documents (Aadhaar / Driving Licence), and location coordinates are encrypted with AES-256 and stored securely.',
        'Exact parking spot addresses are only disclosed to drivers after a booking is confirmed.',
        'We never sell host personal data to third parties under any circumstances.',
      ],
    },
    protection: {
      title: '₹50,000 Host Protection Guarantee',
      icon: ShieldCheck,
      iconColor: 'bg-emerald-50 text-emerald-600',
      paragraphs: [
        'Every booking completed through ParkDady is covered by our ₹50,000 Host Damage Protection Guarantee.',
        'In the rare event of accidental property or gate damage caused by a parked vehicle, ParkDady reimburses repair costs up to ₹50,000 upon claim verification.',
        'Support claims can be submitted directly via the ParkDady Host app within 24 hours of booking completion.',
      ],
    },
  };

  const activeContent = contentMap[type];
  const Icon = activeContent.icon;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl border border-gray-100 max-h-[85vh] flex flex-col animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl ${activeContent.iconColor} flex items-center justify-center shrink-0`}>
              <Icon className="w-5 h-5 stroke-[2]" />
            </div>
            <h3 className="text-sm font-extrabold text-gray-900">{activeContent.title}</h3>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Paragraphs */}
        <div className="space-y-3 overflow-y-auto text-xs text-gray-600 leading-relaxed pr-1 flex-1">
          {activeContent.paragraphs.map((p, idx) => (
            <p key={idx} className="bg-gray-50/70 p-3 rounded-2xl border border-gray-100">
              {p}
            </p>
          ))}
        </div>

        {/* Action Close Button */}
        <button
          onClick={onClose}
          className="w-full py-3 px-4 rounded-2xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition-all shrink-0 shadow-sm"
        >
          Close Document
        </button>
      </div>
    </div>
  );
};
