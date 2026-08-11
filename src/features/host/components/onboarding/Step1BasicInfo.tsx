'use client';

import React from 'react';

interface Step1BasicInfoProps {
  fullName: string;
  setFullName: (v: string) => void;
  mobileNumber: string;
  setMobileNumber: (v: string) => void;
  city: string;
  setCity: (v: string) => void;
  fieldErrors: Record<string, string>;
  onClearError: (field: string) => void;
}

const inputBaseClass = 'w-full bg-white border text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none transition-all placeholder:text-gray-400';
const labelClass = 'text-xs font-medium text-gray-500 block mb-1.5';

export const Step1BasicInfo: React.FC<Step1BasicInfoProps> = ({
  fullName,
  setFullName,
  mobileNumber,
  setMobileNumber,
  city,
  setCity,
  fieldErrors,
  onClearError,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">Personal details</p>
        <h2 className="text-lg font-semibold text-gray-900">Basic information</h2>
      </div>
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Full name *</label>
          <input
            type="text"
            value={fullName}
            onChange={e => { setFullName(e.target.value); onClearError('fullName'); }}
            placeholder="Your full legal name"
            className={`${inputBaseClass} ${
              fieldErrors.fullName
                ? 'border-red-500 ring-2 ring-red-100 animate-shake'
                : 'border-gray-200 focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400'
            }`}
          />
          {fieldErrors.fullName && <p className="text-[11px] font-medium text-red-500 mt-1">⚠️ {fieldErrors.fullName}</p>}
        </div>

        <div>
          <label className={labelClass}>Phone number *</label>
          <input
            type="text"
            value={mobileNumber}
            onChange={e => { setMobileNumber(e.target.value); onClearError('mobileNumber'); }}
            placeholder="+91 98765 43210"
            className={`${inputBaseClass} ${
              fieldErrors.mobileNumber
                ? 'border-red-500 ring-2 ring-red-100 animate-shake'
                : 'border-gray-200 focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400'
            }`}
          />
          {fieldErrors.mobileNumber && <p className="text-[11px] font-medium text-red-500 mt-1">⚠️ {fieldErrors.mobileNumber}</p>}
        </div>

        <div>
          <label className={labelClass}>City *</label>
          <input
            type="text"
            value={city}
            onChange={e => { setCity(e.target.value); onClearError('city'); }}
            placeholder="Mumbai, Delhi, Bangalore..."
            className={`${inputBaseClass} ${
              fieldErrors.city
                ? 'border-red-500 ring-2 ring-red-100 animate-shake'
                : 'border-gray-200 focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400'
            }`}
          />
          {fieldErrors.city && <p className="text-[11px] font-medium text-red-500 mt-1">⚠️ {fieldErrors.city}</p>}
        </div>
      </div>
    </div>
  );
};
