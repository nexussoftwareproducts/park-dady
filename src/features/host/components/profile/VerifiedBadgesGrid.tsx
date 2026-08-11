'use client';

import React from 'react';
import { ShieldCheck, BadgeCheck, FileCheck, Building2, Check } from 'lucide-react';

interface VerifiedBadgesGridProps {
  govtIdType?: string;
  parkingSpaceName?: string;
}

export const VerifiedBadgesGrid: React.FC<VerifiedBadgesGridProps> = ({
  govtIdType = 'Aadhaar',
  parkingSpaceName = 'Parking Space',
}) => {
  const formattedGovtId = govtIdType === 'driving_licence' ? 'Driving Licence' : 'Aadhaar / Govt ID';

  const badges = [
    { title: 'Official Host', sub: 'KYC & Identity Verified', icon: BadgeCheck },
    { title: formattedGovtId, sub: 'Government Audit Passed', icon: FileCheck },
    { title: 'GPS Location Audit', sub: parkingSpaceName, icon: Building2 },
    { title: '₹50,000 Protection', sub: 'Host Property Guarantee', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Verifications & Trust</span>
        <span className="text-[10px] font-bold text-gray-700 bg-gray-100 border border-gray-200/60 px-2 py-0.5 rounded-full flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Verified Host
        </span>
      </div>

      {/* SINGLE COLUMN VERTICAL LIST */}
      <div className="bg-white rounded-3xl border border-gray-100 divide-y divide-gray-50 shadow-2xs overflow-hidden">
        {badges.map((b, idx) => {
          const Icon = b.icon;
          return (
            <div
              key={idx}
              className="p-4 flex items-center justify-between text-left"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gray-100 text-gray-800 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900">{b.title}</p>
                  <p className="text-[11px] text-gray-400 truncate mt-0.5">{b.sub}</p>
                </div>
              </div>

              <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
