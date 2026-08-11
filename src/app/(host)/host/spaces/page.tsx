'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Plus, 
  MapPin, 
  Car, 
  Camera, 
  Eye, 
  Edit3,
  Calendar 
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';

function SpacePhotoCarousel({ images, spaceId }: { images: { image_url: string }[]; spaceId?: string }) {
  const photoUrls = images && images.length > 0
    ? images.map((i) => i.image_url)
    : ['https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600&q=80'];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (photoUrls.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % photoUrls.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [photoUrls.length]);

  return (
    <div className="relative h-48 w-full bg-gray-100 rounded-b-2xl overflow-hidden group shadow-2xs">
      <img
        src={photoUrls[currentIndex]}
        alt="Parking Space Photo"
        className="w-full h-full object-cover transition-all duration-700 ease-in-out"
      />

      {/* Bottom-Only Black and Yellow Glow Shadow Overlay */}
      <div className="absolute bottom-0 inset-x-0 h-16 pointer-events-none rounded-b-2xl bg-gradient-to-t from-black/60 via-black/20 to-transparent shadow-[inset_0_-15px_25px_rgba(250,204,21,0.35)] z-10" />


      {/* Yellow Full Background Top-Right Edit Button Pill */}
      {spaceId && (
        <Link
          href={`/host/spaces/${spaceId}/edit`}
          className="absolute top-3 right-3 z-20 bg-yellow-400 hover:bg-yellow-500 active:scale-95 text-gray-950 text-xs font-extrabold px-3 py-1.5 rounded-full shadow-md border border-yellow-300/80 flex items-center gap-1.5 transition-all"
        >
          <Edit3 className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Edit</span>
        </Link>
      )}

      {/* Auto-Slide Indicator Dots */}
      {photoUrls.length > 1 && (
        <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-1.5 z-10">
          {photoUrls.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentIndex
                  ? 'w-5 bg-yellow-400 shadow-sm'
                  : 'w-1.5 bg-white/70 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MySpacesPage() {
  const [spaces, setSpaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [localApp, setLocalApp] = useState<HostRegistrationApplication | null>(null);

  useEffect(() => {
    // 1. Check local storage fallback application
    try {
      const saved = localStorage.getItem('parkdady_current_host_app');
      if (saved) {
        setLocalApp(JSON.parse(saved));
      }
    } catch (e) {}

    // 2. Fetch from Supabase DB
    async function fetchSpaces() {
      if (supabase) {
        try {
          const { data, error } = await supabase
            .from('parking_spaces')
            .select(`
              *,
              parking_images(*)
            `)
            .order('created_at', { ascending: false });

          if (!error && data) {
            setSpaces(data);
          }
        } catch (err) {
          console.warn('Error fetching spaces from Supabase DB:', err);
        }
      }
      setLoading(false);
    }

    fetchSpaces();
  }, []);

  // Determine display list (Supabase spaces OR localStorage submitted space)
  const displaySpaces = spaces.length > 0 ? spaces : (localApp?.firstParking ? [{
    id: localApp.id || 'local_1',
    title: localApp.firstParking.name || 'My Parking Space',
    parking_type: localApp.firstParking.parkingType || 'garage',
    address: localApp.firstParking.address || 'Vijaya Nagar, Bengaluru',
    car_hourly_price: localApp.firstParking.pricing?.hourly || 40,
    car_daily_price: localApp.firstParking.pricing?.daily || 250,
    total_spaces: localApp.firstParking.totalSpaces || 3,
    schedule: localApp.firstParking.schedule || { openingTime: '00:00', closingTime: '23:59', workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
    parking_images: localApp.firstParking.images?.coverUrl ? [{ image_url: localApp.firstParking.images.coverUrl }] : [],
    status: localApp.status || 'approved',
  }] : []);

  return (
    <div className="p-4 md:p-6 space-y-5 max-w-md mx-auto font-[Inter,system-ui,sans-serif] animate-fadeIn pb-24">
      {/* 1. TOP HEADER BAR WITH CENTERED "MY SPACES" TITLE */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <Link
          href="/host/dashboard"
          className="w-9 h-9 rounded-full bg-white border border-gray-100 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
          title="Back to Dashboard"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </Link>

        <h1 className="text-base font-extrabold text-gray-900 tracking-tight">My Spaces</h1>

        <Link
          href="/host/spaces/add"
          className="w-9 h-9 rounded-full bg-yellow-400 hover:bg-yellow-500 active:scale-95 text-gray-950 flex items-center justify-center shadow-xs transition-all"
          title="Add New Space"
        >
          <Plus className="w-5 h-5 stroke-[2.5]" />
        </Link>
      </div>

      {/* Listed Count Pill */}
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Registered Spaces</span>
        <span className="text-[10px] font-bold text-gray-700 bg-gray-100 px-2.5 py-0.5 rounded-full border border-gray-200/60">
          {displaySpaces.length} Listed
        </span>
      </div>

      {/* 2. SPACES LISTING CARDS */}
      {loading ? (
        <div className="py-12 text-center text-xs text-gray-400">Loading parking spaces...</div>
      ) : displaySpaces.length > 0 ? (
        <div className="space-y-4">
          {displaySpaces.map((sp) => {
            const images = sp.parking_images || [];
            const hourly = sp.car_hourly_price || 40;
            const slots = sp.total_spaces || 3;

            return (
              <div key={sp.id} className="rounded-3xl bg-white border border-gray-100 shadow-sm overflow-hidden animate-scaleUp">
                {/* Edge-to-Edge Photo Carousel with Yellow Top-Right Edit Button */}
                <SpacePhotoCarousel images={images} spaceId={sp.id} />

                {/* Card Body */}
                <div className="p-4 space-y-3">
                  {/* Title & Status Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 text-left">
                      <h3 className="text-base font-extrabold text-gray-900 tracking-tight">{sp.title || sp.name}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1 font-normal">
                        <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span className="truncate">{sp.address}</span>
                      </p>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 border ${
                      sp.is_published === true || sp.status === 'approved'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border-amber-200'
                    }`}>
                      {sp.is_published === true || sp.status === 'approved' ? 'Live on Map' : 'Under Review'}
                    </span>
                  </div>

                  {/* Flat Rate Line */}
                  <div className="flex items-center justify-between text-xs text-gray-600 font-medium px-0.5 pt-0.5">
                    <span className="font-bold text-gray-900">₹{hourly} / hr</span>
                    <span className="font-extrabold text-emerald-600">{slots} Spots Available</span>
                  </div>

                  {/* Action Buttons: View Details & View Bookings */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href={`/host/spaces/${sp.id}`}
                      className="py-3 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold transition-all flex items-center justify-center gap-1.5 text-center"
                    >
                      <Eye className="w-3.5 h-3.5 text-gray-600" />
                      <span>View Details</span>
                    </Link>

                    <Link
                      href="/host/bookings"
                      className="py-3 px-4 rounded-xl bg-gray-950 hover:bg-gray-800 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-1.5 text-center"
                    >
                      <Calendar className="w-3.5 h-3.5 text-yellow-400" />
                      <span>View Bookings</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center border-2 border-dashed border-gray-200 rounded-3xl space-y-3 bg-white">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Car className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-gray-900">No Parking Spaces Added</h3>
            <p className="text-xs text-gray-400">List your garage, driveway, or open plot to start earning daily.</p>
          </div>
          <Link
            href="/host/spaces/add"
            className="inline-flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-500 text-gray-950 text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Your First Space</span>
          </Link>
        </div>
      )}
    </div>
  );
}
