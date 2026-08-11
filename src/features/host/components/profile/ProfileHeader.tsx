'use client';

import React, { useState } from 'react';
import { ArrowLeft, User, MoreVertical, Settings, Info, LogOut, Check, ShieldCheck, BadgeCheck, FileCheck, Building2 } from 'lucide-react';
import Link from 'next/link';

interface ProfileHeaderProps {
  fullName: string;
  mobileNumber?: string;
  email?: string;
  avatarUrl?: string;
  govtIdType?: string;
  parkingSpaceName?: string;
  onBack?: () => void;
  onOpenKnowMore?: () => void;
  onOpenSettings?: () => void;
  onSignOut?: () => void;
}

const maskPhone = (phone?: string) => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 4) {
    return `+91 ••••• ${digits.slice(-4)}`;
  }
  return phone;
};

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  fullName,
  mobileNumber,
  email,
  avatarUrl,
  govtIdType = 'Aadhaar',
  parkingSpaceName = 'Parking Space',
  onBack,
  onOpenKnowMore,
  onOpenSettings,
  onSignOut,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const displaySub = maskPhone(mobileNumber) || email || 'Verified Host';
  const formattedGovtId = govtIdType === 'driving_licence' ? 'Driving Licence' : 'Aadhaar Verified';

  return (
    <div className="space-y-6 relative">
      {/* 1. TOP BAR WITH 3-DOTS MENU */}
      <div className="flex items-center justify-between">
        {onBack ? (
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white border border-gray-100 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
        ) : (
          <Link
            href="/host/dashboard"
            className="w-10 h-10 rounded-full bg-white border border-gray-100 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </Link>
        )}

        <h1 className="text-sm font-bold text-gray-900 tracking-tight">Profile</h1>

        {/* 3-DOTS MENU BUTTON */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="w-10 h-10 rounded-full bg-white border border-gray-100 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
            title="More Options"
          >
            <MoreVertical className="w-5 h-5 stroke-[2]" />
          </button>

          {/* DROPDOWN MENU */}
          {showDropdown && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setShowDropdown(false)}
              />
              <div className="absolute right-0 top-12 z-50 w-44 bg-white rounded-2xl border border-gray-100 shadow-xl p-1.5 space-y-0.5 animate-scaleUp">
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    if (onOpenSettings) onOpenSettings();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                >
                  <Settings className="w-4 h-4 text-gray-600 stroke-[2]" />
                  <span>Settings</span>
                </button>

                <button
                  onClick={() => {
                    setShowDropdown(false);
                    if (onOpenKnowMore) onOpenKnowMore();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                >
                  <Info className="w-4 h-4 text-gray-600 stroke-[2]" />
                  <span>Know More</span>
                </button>

                <div className="border-t border-gray-100 my-1" />

                <button
                  onClick={() => {
                    setShowDropdown(false);
                    if (onSignOut) onSignOut();
                  }}
                  className="w-full px-3 py-2.5 rounded-xl text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-red-500 stroke-[2]" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. PROFILE AVATAR WITH CIRCLE VERIFIED BADGE */}
      <div className="flex flex-col items-center justify-center text-center space-y-3">
        <div className="relative">
          {avatarUrl && !imgFailed ? (
            <img
              src={avatarUrl}
              alt=""
              onError={() => setImgFailed(true)}
              className="w-20 h-20 rounded-full object-cover ring-4 ring-white shadow-md"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-yellow-400 via-amber-400 to-amber-500 text-gray-950 flex items-center justify-center text-2xl font-extrabold ring-4 ring-white shadow-md">
              {(fullName || 'H').charAt(0).toUpperCase() || <User className="w-8 h-8" />}
            </div>
          )}

          {/* VERIFIED CHECKMARK OVERLAY BADGE */}
          <div
            className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-white shadow-xs"
            title="Official Verified Host"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-center gap-1.5">
            <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">{fullName || 'Host User'}</h2>
            <BadgeCheck className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
          </div>
          <p className="text-xs text-gray-400 font-mono">{displaySub}</p>
        </div>
      </div>
    </div>
  );
};
