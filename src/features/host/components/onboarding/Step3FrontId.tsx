'use client';

import React from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

interface Step3FrontIdProps {
  frontImageUrl: string;
  fieldErrors: Record<string, string>;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>, setFn: (u: string) => void) => void;
  setFrontImageUrl: (u: string) => void;
}

export const Step3FrontId: React.FC<Step3FrontIdProps> = ({
  frontImageUrl,
  fieldErrors,
  onFileUpload,
  setFrontImageUrl,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">Document upload</p>
        <h2 className="text-lg font-semibold text-gray-900">Front side of ID</h2>
      </div>
      <div className={`border border-dashed rounded-2xl p-8 bg-white flex flex-col items-center justify-center text-center space-y-3 transition-colors ${
        fieldErrors.frontImageUrl
          ? 'border-red-500 bg-red-50/20 animate-shake ring-2 ring-red-100'
          : 'border-gray-200 hover:border-yellow-400'
      }`}>
        {frontImageUrl ? (
          <div className="space-y-3 w-full">
            <img src={frontImageUrl} alt="Front ID" className="w-full h-40 object-cover rounded-xl" />
            <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-xs font-medium cursor-pointer hover:bg-gray-200 transition-colors">
              <Upload className="w-3.5 h-3.5" /> Change photo
              <input type="file" accept="image/*" onChange={e => onFileUpload(e, setFrontImageUrl)} className="hidden" />
            </label>
          </div>
        ) : (
          <>
            <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-xs text-gray-400">Upload a clear photo of the front side</p>
            <label className="px-5 py-2.5 rounded-xl bg-yellow-400 text-gray-900 text-sm font-medium cursor-pointer hover:bg-yellow-500 transition-colors shadow-sm">
              Choose file
              <input type="file" accept="image/*" onChange={e => onFileUpload(e, setFrontImageUrl)} className="hidden" />
            </label>
          </>
        )}
      </div>
      {fieldErrors.frontImageUrl && <p className="text-[11px] font-medium text-red-500 mt-1 text-center">⚠️ {fieldErrors.frontImageUrl}</p>}
    </div>
  );
};
