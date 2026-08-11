'use client';

import React from 'react';
import { Search, MapPin, Locate, Loader2 } from 'lucide-react';

interface Step7LocationMapProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  mapContainerRef: React.RefObject<HTMLDivElement | null>;
  mapLocation: { lat: number; lng: number; address: string };
  fieldErrors: Record<string, string>;
  locating: boolean;
  onUseCurrentLocation: () => void;
  onSearchPlace: () => void;
}

export const Step7LocationMap: React.FC<Step7LocationMapProps> = ({
  searchQuery,
  setSearchQuery,
  searchInputRef,
  mapContainerRef,
  mapLocation,
  fieldErrors,
  locating,
  onUseCurrentLocation,
  onSearchPlace,
}) => {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs text-gray-400 mb-0.5">Location</p>
        <h2 className="text-lg font-semibold text-gray-900">Where is your parking?</h2>
        <p className="text-xs text-gray-400 mt-1">Search for your address or use your current location.</p>
      </div>

      {/* Current location button */}
      <button
        onClick={onUseCurrentLocation}
        disabled={locating}
        className="w-full py-3 rounded-xl bg-white border border-gray-200 hover:border-yellow-400 text-sm font-medium text-gray-700 flex items-center justify-center gap-2 transition-colors"
      >
        {locating ? (
          <><Loader2 className="w-4 h-4 animate-spin text-gray-400" /> Fetching location...</>
        ) : (
          <><Locate className="w-4 h-4 text-yellow-500" /> Use my current location</>
        )}
      </button>

      {/* Search with autocomplete */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onSearchPlace()}
            placeholder="Search place or address..."
            className={`w-full bg-white border text-gray-900 text-sm rounded-xl pl-10 pr-4 py-3 focus:outline-none transition-all placeholder:text-gray-400 ${
              fieldErrors.mapLocation
                ? 'border-red-500 ring-2 ring-red-100 animate-shake'
                : 'border-gray-200 focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400'
            }`}
          />
        </div>
      </div>

      {fieldErrors.mapLocation && <p className="text-[11px] font-medium text-red-500 mt-1">⚠️ {fieldErrors.mapLocation}</p>}

      {/* Google Map */}
      {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? (
        <div ref={mapContainerRef} className={`w-full h-56 rounded-2xl border overflow-hidden bg-gray-100 ${
          fieldErrors.mapLocation ? 'border-red-500 ring-2 ring-red-100 animate-shake' : 'border-gray-200'
        }`} />
      ) : (
        <div className="w-full h-56 rounded-2xl border border-gray-200 overflow-hidden bg-gray-100 flex flex-col items-center justify-center text-center p-6 space-y-2">
          <MapPin className="w-8 h-8 text-gray-300" />
          <p className="text-xs text-gray-400">Add <code className="bg-gray-100 px-1 py-0.5 rounded text-[10px]">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to .env.local</p>
        </div>
      )}

      {/* Selected address */}
      {mapLocation.address && (
        <div className="px-3 py-2.5 rounded-xl bg-yellow-50 text-xs text-gray-700 flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
          <span className="truncate">{mapLocation.address}</span>
        </div>
      )}
    </div>
  );
};
