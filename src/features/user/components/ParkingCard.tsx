'use client';

import React from 'react';
import { ParkingSpot } from '@/features/shared/types/parking';
import { Star, Zap, Shield, Navigation } from 'lucide-react';
import { calculateDistance } from '@/features/shared/utils/distance';
import Link from 'next/link';

interface ParkingCardProps {
  spot: ParkingSpot;
  onBook: (spot: ParkingSpot) => void;
  isSelected?: boolean;
  userLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
}

export const ParkingCard: React.FC<ParkingCardProps> = ({
  spot,
  onBook,
  isSelected,
  userLocation,
}) => {
  const spotImage =
    Array.isArray(spot.images) && spot.images.length > 0 && spot.images[0]
      ? spot.images[0]
      : 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=600&q=80';

  const distanceText =
    userLocation?.lat && userLocation?.lng && spot.location?.lat && spot.location?.lng
      ? calculateDistance(userLocation.lat, userLocation.lng, spot.location.lat, spot.location.lng)
      : '350 m away';

  const spotRate = spot.hourlyRate || 40;
  const landmarkText = spot.spotLevelInfo || spot.location.city || 'Near Landmark';

  return (
    <div
      className={`group relative bg-white rounded-3xl p-4 border transition-all duration-300 hover:shadow-lg flex flex-col justify-between font-[var(--font-noto-sans),Inter,sans-serif] ${
        isSelected ? 'border-zinc-950 shadow-md ring-2 ring-zinc-950/10' : 'border-zinc-200 hover:border-zinc-400'
      }`}
    >
      <Link href={`/spot/${spot.id}`} className="block">
        {/* Main Row: Left Image Thumbnail + Right Content */}
        <div className="flex items-start gap-3.5 mb-3">
          {/* Left Side: Parking Spot Photo Image */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-zinc-100 shrink-0 border border-zinc-200/90 shadow-2xs">
            <img
              src={spotImage}
              alt={spot.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=600&q=80';
              }}
            />
          </div>

          {/* Right Side: Landmark, Rating, Title & Distance (No Address Text) */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-1">
              {/* Landmark Badge */}
              <span className="text-[10px] font-extrabold text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200/80 truncate max-w-[120px]">
                {landmarkText}
              </span>

              {/* Rating */}
              <div className="flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200/80 shrink-0">
                <Star className="w-3 h-3 text-emerald-600 fill-emerald-500" />
                <span className="text-[11px] font-black text-emerald-950">{spot.rating}</span>
              </div>
            </div>

            {/* Title */}
            <h3 className="font-black text-base text-zinc-950 group-hover:text-amber-600 transition-colors truncate">
              {spot.title}
            </h3>

            {/* GPS Distance Badge */}
            <div className="flex items-center gap-1 text-xs font-bold text-amber-800 pt-0.5">
              <Navigation className="w-3.5 h-3.5 text-amber-600 fill-amber-500 shrink-0" />
              <span>{distanceText}</span>
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
          {spot.amenities.includes('ev_charging') && (
            <span className="text-[10px] font-bold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500 fill-amber-500" /> EV Charging
            </span>
          )}
          {spot.amenities.includes('cctv_security') && (
            <span className="text-[10px] font-bold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200 flex items-center gap-1">
              <Shield className="w-3 h-3 text-zinc-950" /> 24/7 CCTV
            </span>
          )}
        </div>
      </Link>

      {/* Card Footer: Rate in Rupees & Book Spot Button */}
      <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
        <div>
          <span className="text-[9px] uppercase font-black text-zinc-400 block">Hourly Rate</span>
          <div className="flex items-baseline gap-1">
            <span className="text-base sm:text-lg font-black text-zinc-950">₹{spotRate}</span>
            <span className="text-xs font-semibold text-zinc-500">/ hr</span>
          </div>
        </div>

        <Link
          href={`/spot/${spot.id}`}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white font-black text-xs sm:text-sm shadow-sm active:scale-95 transition-all cursor-pointer"
        >
          <span>Book Spot</span>
          <Navigation className="w-3.5 h-3.5 text-amber-400 stroke-[2.5]" />
        </Link>
      </div>
    </div>
  );
};
