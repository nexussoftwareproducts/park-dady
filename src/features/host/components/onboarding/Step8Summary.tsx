'use client';

import React from 'react';

interface Step8SummaryProps {
  fullName: string;
  mobileNumber: string;
  city: string;
  idType: string;
  idNumber: string;
  frontImageUrl: string;
  backImageUrl: string;
  selfieUrl: string;
  parkingName: string;
  parkingType: string;
  parkingPhotos: string[];
  mapLocationAddress: string;
}

export const Step8Summary: React.FC<Step8SummaryProps> = ({
  fullName,
  mobileNumber,
  city,
  idType,
  idNumber,
  frontImageUrl,
  backImageUrl,
  selfieUrl,
  parkingName,
  parkingType,
  parkingPhotos,
  mapLocationAddress,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">Final review</p>
        <h2 className="text-lg font-semibold text-gray-900">Verification summary</h2>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50">
        {[
          ['Name', fullName],
          ['Phone', mobileNumber],
          ['City', city],
          ['ID type', idType.replace('_', ' ')],
          ['ID number', idNumber],
          ['ID photos', frontImageUrl && backImageUrl ? '✓ Uploaded' : 'Missing'],
          ['Selfie', selfieUrl ? '✓ Captured' : 'Missing'],
          ['Parking name', parkingName],
          ['Type', parkingType.charAt(0).toUpperCase() + parkingType.slice(1)],
          ['Photos', `${parkingPhotos.length} uploaded`],
          ['Location', mapLocationAddress],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between items-center px-4 py-3 text-sm">
            <span className="text-gray-400">{label}</span>
            <span className="text-gray-900 font-medium text-right max-w-[55%] truncate">{value || '—'}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
