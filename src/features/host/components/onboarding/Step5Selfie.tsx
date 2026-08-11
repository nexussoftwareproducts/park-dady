'use client';

import React from 'react';
import { Camera, RefreshCw } from 'lucide-react';

interface Step5SelfieProps {
  selfieUrl: string;
  fieldErrors: Record<string, string>;
  isCameraActive: boolean;
  activeCameraTarget: 'selfie' | 'parking';
  videoRef: React.RefObject<HTMLVideoElement | null>;
  onStartCamera: (t?: 'selfie' | 'parking') => void;
  onStopCamera: () => void;
  onCapturePhoto: () => void;
}

export const Step5Selfie: React.FC<Step5SelfieProps> = ({
  selfieUrl,
  fieldErrors,
  isCameraActive,
  activeCameraTarget,
  videoRef,
  onStartCamera,
  onStopCamera,
  onCapturePhoto,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">Liveness check</p>
        <h2 className="text-lg font-semibold text-gray-900">Take a live selfie</h2>
      </div>

      {!isCameraActive && !selfieUrl && (
        <div className={`border border-dashed rounded-2xl p-8 bg-white flex flex-col items-center justify-center text-center space-y-3 transition-colors ${
          fieldErrors.selfieUrl
            ? 'border-red-500 bg-red-50/20 animate-shake ring-2 ring-red-100'
            : 'border-gray-200'
        }`}>
          <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
            <Camera className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-xs text-gray-400">Position your face in center</p>
          <button
            onClick={() => onStartCamera('selfie')}
            className="px-5 py-2.5 rounded-xl bg-gray-900 text-yellow-400 text-sm font-medium flex items-center gap-2 hover:bg-gray-800 transition-colors shadow-sm"
          >
            <Camera className="w-4 h-4" /> Start camera
          </button>
        </div>
      )}

      {fieldErrors.selfieUrl && !selfieUrl && <p className="text-[11px] font-medium text-red-500 mt-1 text-center">⚠️ {fieldErrors.selfieUrl}</p>}

      {isCameraActive && activeCameraTarget === 'selfie' && (
        <div className="p-4 rounded-2xl bg-gray-900 space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-black aspect-video flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline />
          </div>
          <div className="flex gap-2">
            <button
              onClick={onStopCamera}
              className="flex-1 py-2.5 rounded-xl bg-gray-800 text-gray-300 text-xs font-medium hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onCapturePhoto}
              className="flex-1 py-2.5 rounded-xl bg-yellow-400 text-gray-900 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-yellow-500 transition-colors shadow-sm"
            >
              <Camera className="w-3.5 h-3.5" /> Capture photo
            </button>
          </div>
        </div>
      )}

      {selfieUrl && !isCameraActive && (
        <div className="p-4 rounded-2xl bg-white border border-gray-100 space-y-3 text-center">
          <img src={selfieUrl} alt="Selfie preview" className="w-36 h-36 object-cover rounded-full mx-auto ring-4 ring-yellow-400/30" />
          <p className="text-xs font-medium text-green-600">✓ Selfie captured successfully</p>
          <button
            onClick={() => onStartCamera('selfie')}
            className="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-gray-200 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retake selfie
          </button>
        </div>
      )}
    </div>
  );
};
