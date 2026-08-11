'use client';

import React, { useRef, useEffect } from 'react';
import { ParkingSpot } from '@/features/shared/types/parking';
import { calculateDistance } from '@/features/shared/utils/distance';
import { MapPin, Star, ArrowRight, Zap, Navigation } from 'lucide-react';
import Link from 'next/link';

interface MapSpotCarouselProps {
  spots: ParkingSpot[];
  selectedSpotId?: string;
  onSelectSpot: (spot: ParkingSpot) => void;
  onBookSpot: (spot: ParkingSpot) => void;
  userLocation?: {
    lat: number;
    lng: number;
  };
}

export function MapSpotCarousel({
  spots,
  selectedSpotId,
  onSelectSpot,
  onBookSpot,
  userLocation,
}: MapSpotCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Auto-scroll selected card into view in carousel
  useEffect(() => {
    if (selectedSpotId && cardRefs.current[selectedSpotId]) {
      cardRefs.current[selectedSpotId]?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [selectedSpotId]);

  if (spots.length === 0) return null;

  return (
    <div className="absolute bottom-4 left-0 right-0 z-30 font-[var(--font-noto-sans),Inter,sans-serif] pointer-events-auto">
      {/* Un-nested Flat Horizontal Swipe Container (No Outer Box Wrappers) */}
      <div
        ref={containerRef}
        className="flex items-center gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none px-4 py-1"
      >
        {spots.map((spot) => {
          const isSelected = spot.id === selectedSpotId;
          const spotRate = spot.hourlyRate > 100 ? spot.hourlyRate : spot.hourlyRate * 80;
          const imageUrl =
            spot.images && spot.images.length > 0
              ? spot.images[0]
              : 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80';

          const distanceText = calculateDistance(
            userLocation?.lat,
            userLocation?.lng,
            spot.location.lat,
            spot.location.lng
          );

          return (
            <div
              key={spot.id}
              ref={(el) => {
                cardRefs.current[spot.id] = el;
              }}
              onClick={() => onSelectSpot(spot)}
              className={`snap-center shrink-0 w-72 sm:w-80 p-3 rounded-2xl bg-white border transition-all duration-300 cursor-pointer shadow-xl ${
                isSelected
                  ? 'border-amber-400 ring-4 ring-amber-400/30 scale-[1.02] z-10'
                  : 'border-zinc-200/90 hover:border-amber-400 hover:shadow-2xl'
              }`}
            >
              <div className="flex gap-3">
                {/* Left Spot Image */}
                <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-zinc-100 border border-zinc-200/80">
                  <img
                    src={imageUrl}
                    alt={spot.title}
                    className="w-full h-full object-cover"
                  />
                  {spot.amenities?.includes('ev_charging') && (
                    <div className="absolute top-1 left-1 bg-zinc-950/90 text-amber-400 p-1 rounded-md shadow-xs">
                      <Zap className="w-3 h-3 fill-amber-400" />
                    </div>
                  )}
                </div>

                {/* Right Spot Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="text-xs font-black text-zinc-950 truncate tracking-tight">
                        {spot.title}
                      </h4>
                      <div className="flex items-center gap-0.5 text-[10px] font-black text-amber-600 shrink-0 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200/60">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        <span>{spot.rating}</span>
                      </div>
                    </div>

                    <p className="text-[11px] font-semibold text-zinc-500 truncate flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                      <span className="truncate">{spot.location.address}</span>
                    </p>

                    {/* Real GPS Distance Badge */}
                    {distanceText && (
                      <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[10px] font-extrabold border border-zinc-200/80">
                        <Navigation className="w-2.5 h-2.5 text-amber-500 fill-amber-400" />
                        <span>{distanceText}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-zinc-100">
                    <div>
                      <span className="text-xs font-black text-zinc-950">₹{spotRate}</span>
                      <span className="text-[10px] font-bold text-zinc-400">/hr</span>
                    </div>

                    <Link
                      href={`/spot/${spot.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-500 active:scale-95 text-zinc-950 font-black text-[11px] flex items-center gap-1 shadow-2xs transition-all cursor-pointer"
                    >
                      <span>Reserve</span>
                      <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
