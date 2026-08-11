'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapView } from '@/features/shared/components/MapView';
import { ParkingCard } from '@/features/user/components/ParkingCard';
import { BookingModal } from '@/features/user/components/BookingModal';
import { useUserProfile } from '@/features/user/hooks/useUserProfile';
import { useUserLocation } from '@/features/user/hooks/useUserLocation';
import { ParkingSpot, Amenity } from '@/features/shared/types/parking';
import { UserBooking } from '@/features/user/types/user';
import { INITIAL_VEHICLES } from '@/features/shared/data/mockData';
import { Search, MapPin, Inbox, Navigation, Loader2, Bell, Plus, Home, Briefcase, Dumbbell, Zap, Clock, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function ExplorePage() {
  const router = useRouter();
  const { profile, isLoaded: profileLoaded, saveProfile } = useUserProfile();
  const { location, isLocating, error: locationError, requestRealLocation } = useUserLocation();

  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [isLoadingSpots, setIsLoadingSpots] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [bookingSpot, setBookingSpot] = useState<ParkingSpot | null>(null);
  const [activeChip, setActiveChip] = useState<string>('all');
  const [underReviewCount, setUnderReviewCount] = useState<number>(0);
  const [underReviewSpotName, setUnderReviewSpotName] = useState<string>('');

  const hasRequestedLoc = useRef(false);

  // Check local storage host application for under_review listings
  useEffect(() => {
    try {
      const savedApp = localStorage.getItem('parkdady_current_host_app');
      if (savedApp) {
        const parsed = JSON.parse(savedApp);
        const status = (parsed.status || '').toLowerCase();
        if (status && status !== 'approved' && status !== 'active') {
          setUnderReviewCount((prev) => Math.max(prev, 1));
          setUnderReviewSpotName(parsed.firstParking?.name || 'My Parking Space');
        }
      }
    } catch (e) {}
  }, []);

  // Require user login: redirect unauthenticated users to /user-login first
  useEffect(() => {
    if (profileLoaded) {
      const isLoggedIn = Boolean(profile.fullName || profile.email || (profile.id && profile.id !== 'usr_guest'));
      if (!isLoggedIn) {
        router.push('/user-login');
      }
    }
  }, [profileLoaded, profile, router]);

  // Auto-fetch real GPS location & Notification permission on mount
  useEffect(() => {
    if (profileLoaded && !hasRequestedLoc.current) {
      hasRequestedLoc.current = true;

      // 1. Request Chrome Native Push Notification Permission if default
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission()
          .then((perm) => {
            if (perm === 'granted') {
              saveProfile({ notificationsGranted: true });
            }
          })
          .catch((nErr) => console.warn('Notification permission error:', nErr));
      }

      // 2. Request Real GPS location (triggers browser location permission prompt)
      requestRealLocation()
        .then((loc) => {
          // Save to profile in background (for Supabase sync)
          saveProfile({
            lat: loc.lat,
            lng: loc.lng,
            address: loc.address,
            locationGranted: true,
          });
        })
        .catch((err) => {
          console.warn('Auto location fetch on mount failed or denied:', err.message);
        });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileLoaded]);

  // Fetch real parking spaces from Supabase public.parking_spaces database table
  // Use location from hook (fresh GPS) with profile as fallback
  const currentLat = location?.lat || profile.lat;
  const currentLng = location?.lng || profile.lng;

  useEffect(() => {
    async function fetchRealParkingSpaces() {
      setIsLoadingSpots(true);
      try {
        if (supabase) {
          const { data, error } = await supabase.from('parking_spaces').select('*');

          if (error) {
            console.error('Supabase query error for parking_spaces:', error);
          }

          if (data && data.length > 0) {
            const approvedData = data.filter((item: any) => {
              const st = (item.status || '').toLowerCase();
              const isPub = item.is_published;
              const isAct = item.is_active;
              if (isPub === false || isAct === false) {
                return false;
              }
              if (st === 'under_review' || st === 'pending_review' || st === 'submitted' || st === 'pending' || st === 'draft' || st === 'rejected') {
                return false;
              }
              return true;
            });

            if (approvedData.length > 0) {
              // Fetch matching image URLs from public.parking_images relational table
              const spaceIds = approvedData.map((s: any) => s.id).filter(Boolean);
              let imagesMap: Record<string, string[]> = {};

              if (spaceIds.length > 0) {
                const { data: imgData } = await supabase
                  .from('parking_images')
                  .select('parking_space_id, image_url')
                  .in('parking_space_id', spaceIds);

                if (imgData && imgData.length > 0) {
                  imgData.forEach((row: any) => {
                    if (row.parking_space_id && row.image_url) {
                      if (!imagesMap[row.parking_space_id]) {
                        imagesMap[row.parking_space_id] = [];
                      }
                      imagesMap[row.parking_space_id].push(row.image_url);
                    }
                  });
                }
              }

              const formatted: ParkingSpot[] = approvedData.map((item: any, idx: number) => {
                const spotLat = Number(item.latitude ?? item.lat ?? (currentLat ? currentLat + (idx * 0.003 - 0.004) : 12.9716));
                const spotLng = Number(item.longitude ?? item.lng ?? (currentLng ? currentLng + (idx * 0.004 - 0.003) : 77.5946));

                // Resolve images from public.parking_images table, item.images array, and single image fields
                const dbImages: string[] = imagesMap[item.id] || [];

                if (Array.isArray(item.images)) {
                  item.images.forEach((img: any) => {
                    if (typeof img === 'string' && img.startsWith('http')) {
                      dbImages.push(img);
                    }
                  });
                }
                if (item.image_url && typeof item.image_url === 'string') dbImages.push(item.image_url);
                if (item.cover_image && typeof item.cover_image === 'string') dbImages.push(item.cover_image);

                const finalImages = dbImages.length > 0
                  ? Array.from(new Set(dbImages))
                  : ['https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'];

                return {
                  id: item.id || `spot_db_${idx}`,
                  title: item.title || item.name || item.address || `Verified Parking Space #${idx + 1}`,
                  description: item.landmark ? `Landmark: ${item.landmark}` : (item.description || 'Secure parking slot listed on ParkDady'),
                  hostId: item.host_id || item.host_profile_id || 'host_1',
                  hostName: item.host_name || 'Verified Host',
                  hourlyRate: Number(item.hourly_rate || item.car_hourly_price || item.price_per_hour || item.price || 40),
                  dailyRate: Number(item.daily_rate || item.car_daily_price || 350),
                  monthlyRate: Number(item.monthly_rate || 5000),
                  location: {
                    address: item.address || item.landmark || 'Nearby Location',
                    city: item.city || 'Bengaluru',
                    lat: spotLat,
                    lng: spotLng,
                  },
                  rating: Number(item.rating || 4.9),
                  totalReviews: Number(item.reviews_count || item.total_reviews || 8),
                  totalSlots: Number(item.total_spaces || item.total_bays || 10),
                  availableSlots: Number(item.available_spaces || item.available_bays || item.total_spaces || 5),
                  amenities: Array.isArray(item.amenities) ? (item.amenities as Amenity[]) : ['cctv_security', 'covered'],
                  images: finalImages,
                  isInstantBooking: Boolean(item.is_instant_booking ?? true),
                  spotLevelInfo: item.landmark || 'Level 1, Bay A',
                };
              });
              setSpots(formatted);
            } else {
              setSpots([]);
            }
          } else {
            setSpots([]);
          }
        } else {
          setSpots([]);
        }
      } catch (err) {
        console.error('Error fetching real parking spaces from Supabase', err);
        setSpots([]);
      } finally {
        setIsLoadingSpots(false);
      }
    }

    fetchRealParkingSpaces();
  }, [currentLat, currentLng]);

  const handleRecalibrateGPS = async () => {
    try {
      const loc = await requestRealLocation();
      await saveProfile({
        lat: loc.lat,
        lng: loc.lng,
        address: loc.address,
        locationGranted: true,
      });
    } catch (e) {
      console.warn('GPS Recalibration failed', e);
    }
  };

  const filteredSpots = useMemo(() => {
    let list = spots.filter((spot) => {
      const matchesSearch =
        spot.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        spot.location.address.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;
      if (activeChip === 'ev') return spot.amenities.includes('ev_charging');
      if (activeChip === 'office') return spot.amenities.includes('twenty_four_seven');
      return true;
    });

    if (currentLat && currentLng) {
      list = [...list].sort((a, b) => {
        const distA = Math.hypot(
          (a.location?.lat || 0) - currentLat,
          (a.location?.lng || 0) - currentLng
        );
        const distB = Math.hypot(
          (b.location?.lat || 0) - currentLat,
          (b.location?.lng || 0) - currentLng
        );
        return distA - distB;
      });
    }

    return list;
  }, [spots, searchQuery, activeChip, currentLat, currentLng]);

  const handleBookingSuccess = (newBooking: UserBooking) => {
    const existing = JSON.parse(localStorage.getItem('parkdady_user_bookings') || '[]');
    localStorage.setItem('parkdady_user_bookings', JSON.stringify([newBooking, ...existing]));
    setBookingSpot(null);
    router.push('/active-ticket');
  };

  // Use fresh GPS location from hook, fallback to profile
  const currentAddress = location?.address || profile.address;
  const userLocationObj =
    currentLat && currentLng && currentAddress
      ? { lat: currentLat, lng: currentLng, address: currentAddress }
      : undefined;

  const firstName = profile.fullName ? profile.fullName.split(' ')[0] : 'Driver';

  return (
    <div suppressHydrationWarning className="space-y-5 animate-fadeIn font-[var(--font-noto-sans),Inter,sans-serif]">
      {/* 1. REFINED GREETING HEADER WITH PRECISE FETCHED ADDRESS */}
      <div className="flex items-start justify-between pt-1">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-950 tracking-tight">
            Hi {firstName}
          </h1>

          {/* Precise GPS Location Badge */}
          <div className={`flex items-center gap-1.5 text-xs font-bold mt-0.5 ${
            locationError && !currentAddress ? 'text-rose-600' : 'text-amber-900'
          }`}>
            <span className={`w-2 h-2 rounded-full shrink-0 ${
              locationError && !currentAddress
                ? 'bg-rose-500'
                : currentAddress
                  ? 'bg-emerald-500'
                  : 'bg-amber-500 animate-pulse'
            }`} />
            <MapPin className={`w-3.5 h-3.5 shrink-0 ${
              locationError && !currentAddress ? 'text-rose-500' : 'text-amber-600 fill-amber-500'
            }`} />
            <span className="truncate max-w-[260px] sm:max-w-xs">
              {isLocating
                ? 'Fetching precise location...'
                : currentAddress
                  ? currentAddress
                  : locationError
                    ? locationError
                    : 'Tap 🔔 to locate'}
            </span>
          </div>
        </div>

        {/* Bell Button with Red Notification Badge */}
        <button
          onClick={handleRecalibrateGPS}
          disabled={isLocating}
          className="relative w-11 h-11 rounded-full bg-white border border-zinc-200 text-zinc-900 flex items-center justify-center shadow-xs hover:bg-zinc-50 transition-all cursor-pointer group shrink-0 active:scale-95 disabled:opacity-50"
          title="Refresh GPS & Notifications"
        >
          {isLocating ? (
            <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
          ) : (
            <>
              <Bell className="w-4.5 h-4.5 text-zinc-900 group-hover:scale-110 transition-transform" />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-rose-500 border-2 border-white animate-pulse" />
            </>
          )}
        </button>
      </div>

      {/* 2. PRIMARY SEARCH INPUT BAR */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4.5 top-3.5 text-zinc-400" />
        <input
          type="text"
          placeholder="Where to?"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white border border-zinc-200/90 text-zinc-950 text-xs sm:text-sm font-semibold rounded-full pl-12 pr-5 py-3 shadow-2xs focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 transition-colors"
        />
      </div>

      {/* 3. HORIZONTAL QUICK LOCATION CHIPS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setActiveChip('all')}
          className="px-3.5 py-2 rounded-full bg-yellow-400 hover:bg-yellow-500 text-zinc-950 font-black text-xs flex items-center gap-1 shadow-2xs transition-all active:scale-95 shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-zinc-950" />
          <span>Add</span>
        </button>

        <button
          onClick={() => setActiveChip('home')}
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
            activeChip === 'home'
              ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
              : 'bg-white text-zinc-700 hover:text-zinc-950 border-zinc-200 shadow-2xs'
          }`}
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>

        <button
          onClick={() => setActiveChip('office')}
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
            activeChip === 'office'
              ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
              : 'bg-white text-zinc-700 hover:text-zinc-950 border-zinc-200 shadow-2xs'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>Office</span>
        </button>

        <button
          onClick={() => setActiveChip('gym')}
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
            activeChip === 'gym'
              ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
              : 'bg-white text-zinc-700 hover:text-zinc-950 border-zinc-200 shadow-2xs'
          }`}
        >
          <Dumbbell className="w-3.5 h-3.5" />
          <span>Gym</span>
        </button>

        <button
          onClick={() => setActiveChip('ev')}
          className={`px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
            activeChip === 'ev'
              ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
              : 'bg-white text-zinc-700 hover:text-zinc-950 border-zinc-200 shadow-2xs'
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span>EV Fast Charge</span>
        </button>
      </div>

      {/* 4. MAP VIEW */}
      <MapView
        spots={filteredSpots}
        selectedSpotId={selectedSpot?.id}
        userLocation={userLocationObj}
        onSelectSpot={(spot) => setSelectedSpot(spot)}
        onBookSpot={(spot) => setBookingSpot(spot)}
      />

      {/* 5. ULTRA-MINIMAL FLAT PARKING SPOTS SECTION (NO NESTED CONTAINERS) */}
      <div className="space-y-3 pt-1 font-[var(--font-noto-sans),Inter,sans-serif]">
        <div className="flex items-center gap-2 pb-0.5">
          <div className="w-7 h-7 rounded-full bg-zinc-950 text-yellow-400 flex items-center justify-center font-black shadow-xs shrink-0">
            <Navigation className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
          </div>
          <h2 className="text-sm sm:text-base font-black text-zinc-950 tracking-tight">
            Available Parkings Near You ({filteredSpots.length})
          </h2>
        </div>

        {/* Spot Cards / Un-nested Clean Empty State */}
        {isLoadingSpots ? (
          <div className="py-8 text-center space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-amber-500 mx-auto" />
            <p className="text-xs font-bold text-zinc-400">Searching nearby parking spaces...</p>
          </div>
        ) : filteredSpots.length === 0 ? (
          <div className="py-8 text-center space-y-1">
            <Inbox className="w-6 h-6 text-zinc-400 mx-auto stroke-[1.75]" />
            <h3 className="text-xs font-black text-zinc-900 tracking-tight">
              No Parking Spaces Available Nearby
            </h3>
            <p className="text-[11px] font-medium text-zinc-400">
              Please check back after some time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSpots.map((spot) => (
              <ParkingCard
                key={spot.id}
                spot={spot}
                isSelected={selectedSpot?.id === spot.id}
                userLocation={userLocationObj}
                onBook={(s) => setBookingSpot(s)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {bookingSpot && (
        <BookingModal
          spot={bookingSpot}
          vehicles={INITIAL_VEHICLES}
          onClose={() => setBookingSpot(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
