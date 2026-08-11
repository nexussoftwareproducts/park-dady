'use client';

import React from 'react';
import { GovernmentIdType } from '@/features/host/types/onboarding';

interface Step2GovtIdProps {
  idType: GovernmentIdType;
  setIdType: (t: GovernmentIdType) => void;
  idNumber: string;
  setIdNumber: (v: string) => void;
  fieldErrors: Record<string, string>;
  onClearError: (field: string) => void;
}

const inputBaseClass = 'w-full bg-white border text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none transition-all placeholder:text-gray-400';
const labelClass = 'text-xs font-medium text-gray-500 block mb-1.5';

export const Step2GovtId: React.FC<Step2GovtIdProps> = ({
  idType,
  setIdType,
  idNumber,
  setIdNumber,
  fieldErrors,
  onClearError,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">Identity verification</p>
        <h2 className="text-lg font-semibold text-gray-900">Government ID</h2>
      </div>
      <div className="space-y-4">
        <div>
          <label className={labelClass}>Select ID type</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'aadhaar' as const, label: 'Aadhaar' },
              { id: 'driving_licence' as const, label: 'Driving License' },
              { id: 'voter_id' as const, label: 'Voter ID' },
              { id: 'passport' as const, label: 'Passport' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => { setIdType(item.id); onClearError('idType'); }}
                className={`py-3 px-3 rounded-xl text-xs font-medium transition-all text-center ${
                  idType === item.id
                    ? 'bg-yellow-400 text-gray-900 shadow-sm font-semibold'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={labelClass}>ID number *</label>
          <input
            type="text"
            value={idNumber}
            onChange={e => { setIdNumber(e.target.value); onClearError('idNumber'); }}
            placeholder="Enter your ID number"
            className={`${inputBaseClass} ${
              fieldErrors.idNumber
                ? 'border-red-500 ring-2 ring-red-100 animate-shake'
                : 'border-gray-200 focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400'
            }`}
          />
          {fieldErrors.idNumber && <p className="text-[11px] font-medium text-red-500 mt-1">⚠️ {fieldErrors.idNumber}</p>}
        </div>
      </div>
    </div>
  );
};
