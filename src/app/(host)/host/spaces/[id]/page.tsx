'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Camera, 
  CheckCircle2, 
  Edit3, 
  Calendar,
  Car,
  Bike
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import { EditSpaceModal } from '@/features/host/components/spaces/EditSpaceModal';

function SpacePhotoCarousel({ images }: { images: { image_url: string }[] }) {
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
    <div className="relative w-full h-full bg-gray-100 group">
      <img
        src={photoUrls[currentIndex]}
        alt="Parking Space Photo"
        className="w-full h-full object-cover transition-all duration-700 ease-in-out"
      />

      {/* Bottom-Only Black and Yellow Glow Shadow Overlay */}
      <div className="absolute bottom-0 inset-x-0 h-16 pointer-events-none bg-gradient-to-t from-black/60 via-black/20 to-transparent shadow-[inset_0_-15px_25px_rgba(250,204,21,0.35)] z-10" />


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

export default function SpaceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const spaceId = params?.id as string;

  const [space, setSpace] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    async function loadSpaceDetails() {
      // 1. Try loading from Supabase DB
      if (supabase && spaceId && spaceId !== 'local_1') {
        try {
          const { data } = await supabase
            .from('parking_spaces')
            .select(`
              *,
              parking_images(*)
            `)
            .eq('id', spaceId)
            .single();

          if (data) {
            setSpace(data);
            setLoading(false);
            return;
          }
        } catch (e) {}
      }

      // 2. Fallback to localStorage data
      try {
        const saved = localStorage.getItem('parkdady_current_host_app');
        if (saved) {
          const app: HostRegistrationApplication = JSON.parse(saved);
          if (app.firstParking) {
            setSpace({
              id: app.id || 'local_1',
              title: app.firstParking.name || 'My Parking Space',
              parking_type: app.firstParking.parkingType || 'garage',
              address: app.firstParking.address || 'Vijaya Nagar, Bengaluru',
              car_hourly_price: app.firstParking.pricing?.hourly || 40,
              car_daily_price: app.firstParking.pricing?.daily || 250,
              bike_hourly_price: 15,
              bike_daily_price: 90,
              car_capacity: 0,
              bike_capacity: 0,
              total_spaces: app.firstParking.totalSpaces || 0,
              schedule: app.firstParking.schedule || { openingTime: '00:00', closingTime: '23:59', workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
              parking_images: app.firstParking.images?.coverUrl ? [{ image_url: app.firstParking.images.coverUrl }] : [],
              status: app.status || 'approved',
            });
          }
        }
      } catch (e) {}

      setLoading(false);
    }

    loadSpaceDetails();
  }, [spaceId]);

  if (loading) {
    return (
      <div className="max-w-md mx-auto min-h-screen py-20 text-center text-xs text-gray-400 font-[Inter,system-ui,sans-serif]">
        Loading space details...
      </div>
    );
  }

  if (!space) {
    return (
      <div className="max-w-md mx-auto min-h-screen py-20 text-center space-y-4 px-4 font-[Inter,system-ui,sans-serif]">
        <h2 className="text-base font-bold text-gray-900">Space Not Found</h2>
        <p className="text-xs text-gray-500">The requested parking space could not be found.</p>
        <Link
          href="/host/spaces"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-400 text-gray-950 font-bold text-xs shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to My Spaces</span>
        </Link>
      </div>
    );
  }

  const images = space.parking_images || [];
  const coverImage = images[0]?.image_url || 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600&q=80';
  const cars = space.car_capacity || 0;
  const bikes = space.bike_capacity || 0;
  const isApproved = space.status === 'approved' || space.is_published !== false;

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50/50 p-4 md:p-6 space-y-5 font-[Inter,system-ui,sans-serif] animate-fadeIn pb-24">
      {/* 1. TOP HEADER */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <Link
          href="/host/spaces"
          className="w-9 h-9 rounded-full bg-white border border-gray-100 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
          title="Back to My Spaces"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </Link>

        <h1 className="text-base font-extrabold text-gray-900 tracking-tight">Space Details</h1>

        <div className="w-9" />
      </div>

      {/* 2. COVER PHOTO SLIDESHOW & VERIFICATION STATUS BADGE */}
      <div className="relative h-56 rounded-3xl overflow-hidden bg-gray-100 shadow-md">
        <SpacePhotoCarousel images={images} />

        <div className="absolute top-3 left-3 z-20">
          {isApproved ? (
            <span className="text-[10px] font-extrabold bg-emerald-600/95 backdrop-blur-md text-white px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
              <CheckCircle2 className="w-3 h-3 stroke-[3]" /> Verified & Live
            </span>
          ) : (
            <span className="text-[10px] font-extrabold bg-amber-500/95 backdrop-blur-md text-white px-3 py-1 rounded-full flex items-center gap-1 shadow-md">
              <Clock className="w-3 h-3 animate-pulse" /> Under Review
            </span>
          )}
        </div>
      </div>

      {/* 3. MAIN DETAILS CARD */}
      <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">{space.title}</h2>
          <p className="text-xs text-gray-500 flex items-center gap-1 font-normal">
            <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>{space.address}</span>
          </p>
        </div>

        {/* Vehicle Capacity Breakdown */}
        <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-around text-xs font-semibold text-gray-700">
          <span className="flex items-center gap-1.5 text-gray-900">
            <Car className="w-4 h-4 text-gray-700" />
            <span>{cars} Car Spots</span>
          </span>
          <span className="text-gray-300">•</span>
          <span className="flex items-center gap-1.5 text-gray-900">
            <Bike className="w-4 h-4 text-gray-700" />
            <span>{bikes} Bike Spots</span>
          </span>
        </div>

        {/* Real Amenities List */}
        {space.amenities && space.amenities.length > 0 && (
          <div className="space-y-1.5 pt-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Amenities</span>
            <div className="flex flex-wrap gap-1.5">
              {space.amenities.map((item: string, idx: number) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-gray-100 border border-gray-200 text-[10px] font-bold text-gray-700"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Unified Clean Pricing Breakdown for Car & Bike */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 text-center space-y-1">
            <span className="text-[10px] font-bold text-gray-600 flex items-center justify-center gap-1">
              <Car className="w-3.5 h-3.5 text-gray-700" /> Car Rate
            </span>
            <p className="font-extrabold text-gray-900 text-xs">₹{space.car_hourly_price || 0} / hr</p>
            <p className="text-[10px] text-gray-500 font-medium">₹{space.car_daily_price || 0} / day</p>
          </div>

          <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 text-center space-y-1">
            <span className="text-[10px] font-bold text-gray-600 flex items-center justify-center gap-1">
              <Bike className="w-3.5 h-3.5 text-gray-700" /> Bike Rate
            </span>
            <p className="font-extrabold text-gray-900 text-xs">₹{space.bike_hourly_price || 15} / hr</p>
            <p className="text-[10px] text-gray-500 font-medium">₹{space.bike_daily_price || 90} / day</p>
          </div>
        </div>
      </div>

      {/* Quick Link to Dedicated Availability Page */}
      <Link
        href="/host/availability"
        className="w-full p-4 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-xs font-bold border border-emerald-200 transition-all flex items-center justify-between cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Manage Live Availability & Walk-in Bays</span>
        </div>
        <ArrowLeft className="w-4 h-4 text-emerald-800 rotate-180" />
      </Link>

      {/* 4. ACTIONS */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Link
          href="/host/bookings"
          className="py-3.5 px-4 rounded-2xl bg-gray-950 hover:bg-gray-800 text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-2 text-center"
        >
          <Calendar className="w-4 h-4 text-yellow-400" />
          <span>View Bookings</span>
        </Link>

        <Link
          href={`/host/spaces/${spaceId}/edit`}
          className="py-3.5 px-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-gray-950 text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-2 text-center"
        >
          <Edit3 className="w-4 h-4" />
          <span>Edit Details</span>
        </Link>
      </div>

      {/* Edit Space Modal */}
      <EditSpaceModal
        isOpen={showEditModal}
        space={space}
        onClose={() => setShowEditModal(false)}
        onSaveSuccess={(updated) => setSpace(updated)}
      />
    </div>
  );
}
