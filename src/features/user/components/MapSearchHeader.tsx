'use client';

import React from 'react';
import { Search, X, MapPin, Minimize2, Sparkles } from 'lucide-react';

interface MapSearchHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onClearSearch: () => void;
  spotCount: number;
  onMinimize: () => void;
  currentAddress?: string;
}

export function MapSearchHeader({
  searchQuery,
  onSearchChange,
  onClearSearch,
  spotCount,
  onMinimize,
  currentAddress,
}: MapSearchHeaderProps) {
  return (
    <div className="absolute top-4 left-4 right-4 z-30 font-[var(--font-noto-sans),Inter,sans-serif]">
      <div className="bg-white/95 backdrop-blur-xl border border-zinc-200/90 rounded-2xl shadow-xl p-2.5 sm:p-3 flex items-center gap-2.5 transition-all">
        {/* Search Icon & Input Bar */}
        <div className="relative flex-1 flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-amber-500 pointer-events-none stroke-[2.5]" />
          <input
            type="text"
            placeholder={currentAddress ? `Search near ${currentAddress.split(',')[0]}...` : "Search area, landmark, or street..."}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-zinc-50 border border-zinc-200/70 text-zinc-950 text-xs sm:text-sm font-bold rounded-xl pl-10 pr-9 py-2.5 focus:outline-none focus:border-amber-500 focus:bg-white placeholder:text-zinc-400 placeholder:font-medium transition-all"
          />
          {searchQuery && (
            <button
              onClick={onClearSearch}
              className="absolute right-3 p-1 rounded-full text-zinc-400 hover:text-zinc-900 transition-colors cursor-pointer"
              title="Clear search"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          )}
        </div>

        {/* Spot Count Pill */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 text-amber-900 font-black text-xs border border-amber-200/60 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
          <span>{spotCount} Available</span>
        </div>

        {/* Exit / Minimize Fullscreen Button */}
        <button
          onClick={onMinimize}
          className="px-3.5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 active:scale-95 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer shrink-0"
          title="Exit Full Screen Map (Esc)"
        >
          <Minimize2 className="w-4 h-4 text-amber-400 stroke-[2.5]" />
          <span className="hidden md:inline">Exit Map</span>
        </button>
      </div>
    </div>
  );
}
