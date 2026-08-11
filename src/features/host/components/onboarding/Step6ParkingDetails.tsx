'use client';

import React from 'react';
import { Camera, Upload, Trash2, Plus, TreePine, Home, Warehouse, Car } from 'lucide-react';

interface Step6ParkingDetailsProps {
  parkingName: string;
  setParkingName: (v: string) => void;
  parkingType: 'open' | 'covered' | 'garage' | 'basement';
  setParkingType: (t: 'open' | 'covered' | 'garage' | 'basement') => void;
  parkingPhotos: string[];
  setParkingPhotos: React.Dispatch<React.SetStateAction<string[]>>;
  fieldErrors: Record<string, string>;
  isCameraActive: boolean;
  activeCameraTarget: 'selfie' | 'parking';
  videoRef: React.RefObject<HTMLVideoElement | null>;
  showPhotoMenu: boolean;
  setShowPhotoMenu: (b: boolean) => void;
  photoFileRef: React.RefObject<HTMLInputElement | null>;
  onStartCamera: (t?: 'selfie' | 'parking') => void;
  onStopCamera: () => void;
  onCapturePhoto: () => void;
  onAddParkingPhoto: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearError: (field: string) => void;
}

const inputBaseClass = 'w-full bg-white border text-gray-900 text-sm rounded-xl px-4 py-3 focus:outline-none transition-all placeholder:text-gray-400';
const labelClass = 'text-xs font-medium text-gray-500 block mb-1.5';

export const Step6ParkingDetails: React.FC<Step6ParkingDetailsProps> = ({
  parkingName,
  setParkingName,
  parkingType,
  setParkingType,
  parkingPhotos,
  setParkingPhotos,
  fieldErrors,
  isCameraActive,
  activeCameraTarget,
  videoRef,
  showPhotoMenu,
  setShowPhotoMenu,
  photoFileRef,
  onStartCamera,
  onStopCamera,
  onCapturePhoto,
  onAddParkingPhoto,
  onClearError,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">Your parking space</p>
        <h2 className="text-lg font-semibold text-gray-900">Describe your space</h2>
        <p className="text-xs text-gray-400 mt-1">Help drivers understand what your parking looks like.</p>
      </div>
      <div className="space-y-5">
        {/* Parking Name */}
        <div>
          <label className={labelClass}>What should we call your space? *</label>
          <input
            type="text"
            value={parkingName}
            onChange={e => { setParkingName(e.target.value); onClearError('parkingName'); }}
            placeholder="e.g. Sunny Driveway near MG Road"
            className={`${inputBaseClass} ${
              fieldErrors.parkingName
                ? 'border-red-500 ring-2 ring-red-100 animate-shake'
                : 'border-gray-200 focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400'
            }`}
          />
          {fieldErrors.parkingName && <p className="text-[11px] font-medium text-red-500 mt-1">⚠️ {fieldErrors.parkingName}</p>}
          {!fieldErrors.parkingName && <p className="text-[10px] text-gray-300 mt-1">Tip: Include your area name — it helps drivers find you faster</p>}
        </div>

        {/* Parking Type */}
        <div>
          <label className={labelClass}>What type of parking is it?</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'open' as const, label: 'Open / Outdoor', icon: TreePine, desc: 'No roof coverage' },
              { id: 'covered' as const, label: 'Covered', icon: Home, desc: 'Has roof / shade' },
              { id: 'garage' as const, label: 'Garage', icon: Warehouse, desc: 'Enclosed structure' },
              { id: 'basement' as const, label: 'Basement', icon: Car, desc: 'Underground level' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setParkingType(item.id)}
                className={`p-3 rounded-xl text-left transition-all flex items-start gap-2.5 ${
                  parkingType === item.id
                    ? 'bg-yellow-400 shadow-sm'
                    : 'bg-white border border-gray-200 hover:border-gray-300'
                }`}
              >
                <item.icon className={`w-4 h-4 mt-0.5 shrink-0 ${parkingType === item.id ? 'text-gray-900' : 'text-gray-400'}`} />
                <div>
                  <p className={`text-xs font-medium ${parkingType === item.id ? 'text-gray-900' : 'text-gray-700'}`}>{item.label}</p>
                  <p className={`text-[10px] ${parkingType === item.id ? 'text-gray-700' : 'text-gray-400'}`}>{item.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Photos Section */}
        <div className="space-y-3">
          <div>
            <label className={labelClass}>Photos of your space *</label>
            <p className="text-[10px] text-gray-300">Tap + to add. More photos = more bookings!</p>
          </div>

          <input ref={photoFileRef} type="file" accept="image/*" onChange={onAddParkingPhoto} className="hidden" />

          {/* Photo grid with + tile */}
          {!isCameraActive && (
            <div className="grid grid-cols-3 gap-2">
              {parkingPhotos.map((p, i) => (
                <div key={i} className="relative group rounded-xl overflow-hidden h-24 bg-gray-100">
                  <img src={p} alt="" className="w-full h-full object-cover" />
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 text-[9px] bg-yellow-400 text-gray-900 px-1.5 py-0.5 rounded font-medium">Cover</span>
                  )}
                  <button
                    onClick={() => setParkingPhotos(prev => prev.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}

              <div className="relative">
                <button
                  onClick={() => setShowPhotoMenu(!showPhotoMenu)}
                  className={`w-full h-24 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all ${
                    fieldErrors.parkingPhotos
                      ? 'border-red-500 bg-red-50/20 animate-shake ring-2 ring-red-100'
                      : 'border-gray-200 hover:border-yellow-400 bg-gray-50 hover:bg-yellow-50'
                  }`}
                >
                  <Plus className="w-5 h-5 text-gray-400" />
                  <span className="text-[10px] text-gray-400">Add</span>
                </button>

                {showPhotoMenu && (
                  <div className="absolute left-0 right-0 mt-1 bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden z-20 animate-fadeIn min-w-[180px]">
                    <button
                      onClick={() => { setShowPhotoMenu(false); onStartCamera('parking'); }}
                      className="w-full px-3 py-3 text-left text-xs font-medium text-gray-900 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5 text-gray-400" /> Camera
                    </button>
                    <div className="border-t border-gray-100" />
                    <button
                      onClick={() => { setShowPhotoMenu(false); photoFileRef.current?.click(); }}
                      className="w-full px-3 py-3 text-left text-xs font-medium text-gray-900 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 text-gray-400" /> Gallery
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {fieldErrors.parkingPhotos && <p className="text-[11px] font-medium text-red-500 mt-1">⚠️ {fieldErrors.parkingPhotos}</p>}

          {isCameraActive && activeCameraTarget === 'parking' && (
            <div className="p-3 rounded-xl bg-gray-900 space-y-2">
              <video ref={videoRef} className="w-full h-40 object-cover rounded-lg" autoPlay playsInline />
              <div className="flex gap-2">
                <button
                  onClick={onStopCamera}
                  className="flex-1 py-2.5 rounded-lg bg-gray-700 text-white text-xs font-medium hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={onCapturePhoto}
                  className="flex-1 py-2.5 rounded-lg bg-yellow-400 text-gray-900 text-xs font-medium flex items-center justify-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5" /> Capture
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
