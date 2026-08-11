'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useUserLocation } from '@/features/user/hooks/useUserLocation';
import { ParkingSpot, Amenity } from '@/features/shared/types/parking';
import { UserBooking, Vehicle, VehicleType } from '@/features/user/types/user';
import { calculateDistance } from '@/features/shared/utils/distance';
import { supabase } from '@/lib/supabase';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Share2,
  Star,
  Clock,
  Car,
  Bike,
  Navigation,
  Loader2,
  Building2,
  CreditCard,
  CheckCircle2,
  Wallet,
  QrCode,
  ListOrdered,
  Calendar as CalendarIcon,
  AlertCircle,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

// 12-Hour AM/PM Format Helper
function format12Hour(time24: string): string {
  if (!time24) return '';
  const parts = time24.split(':');
  let h = parseInt(parts[0], 10);
  const m = parts[1] || '00';
  if (isNaN(h)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h.toString().padStart(2, '0')}:${m} ${period}`;
}

// Format YYYY-MM-DD into readable date (e.g. "Sun, Aug 9")
function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  } catch (e) {
    return dateStr;
  }
}

// Generate 12-Hour Time Options matching host operating schedule
function generate12HourTimeOptions(open24: string = '00:00', close24: string = '23:59'): { value: string; label: string }[] {
  const options: { value: string; label: string }[] = [];
  const startHour = parseInt(open24.split(':')[0] || '0', 10);
  const endHour = parseInt(close24.split(':')[0] || '23', 10);

  for (let h = startHour; h <= endHour; h++) {
    for (let m of [0, 30]) {
      if (h === endHour && m > 30) continue;
      const hStr = h.toString().padStart(2, '0');
      const mStr = m.toString().padStart(2, '0');
      const val24 = `${hStr}:${mStr}`;
      options.push({
        value: val24,
        label: format12Hour(val24),
      });
    }
  }
  return options;
}

export default function SpotDetailsPage({ params }: PageProps) {
  const router = useRouter();
  const { id: spotId } = use(params);
  const { location: userGpsLocation } = useUserLocation();

  const [spot, setSpot] = useState<ParkingSpot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Live Availability States from Supabase
  const [carCap, setCarCap] = useState(2);
  const [bikeCap, setBikeCap] = useState(5);
  const [offlineCars, setOfflineCars] = useState(0);
  const [offlineBikes, setOfflineBikes] = useState(0);
  const [activeAppCars, setActiveAppCars] = useState(0);
  const [activeAppBikes, setActiveAppBikes] = useState(0);
  const [isSpacePaused, setIsSpacePaused] = useState(false);

  // Dedicated Checkout & Success View States
  const [showCheckoutView, setShowCheckoutView] = useState(false);
  const [createdBooking, setCreatedBooking] = useState<UserBooking | null>(null);

  const [selectedVehicleType, setSelectedVehicleType] = useState<'car' | 'bike'>('car');
  const [durationHours, setDurationHours] = useState(2);

  // Booking Date & 12-Hour Time Range States
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const [exactStartTime, setExactStartTime] = useState('09:00');
  const [exactEndTime, setExactEndTime] = useState('11:00');

  // Normal Form Filling Vehicle Inputs
  const [vehicleNameInput, setVehicleNameInput] = useState('');
  const [licensePlateInput, setLicensePlateInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedGarageVehicles, setSavedGarageVehicles] = useState<Vehicle[]>([]);

  // Fetch saved vehicles from Supabase public.vehicles table for instant quick-select
  useEffect(() => {
    async function loadUserVehicles() {
      if (supabase) {
        const { data } = await supabase
          .from('vehicles')
          .select('*')
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          const mapped: Vehicle[] = data.map((v: any) => ({
            id: v.id,
            name: v.name,
            licensePlate: v.license_plate,
            type: (v.vehicle_type || 'sedan') as VehicleType,
            isDefault: Boolean(v.is_default),
          }));
          setSavedGarageVehicles(mapped);
          const defaultVeh = mapped.find((v) => v.isDefault) || mapped[0];
          if (defaultVeh) {
            setVehicleNameInput(defaultVeh.name);
            setLicensePlateInput(defaultVeh.licensePlate);
            setSelectedVehicleType(defaultVeh.type === 'bike' ? 'bike' : 'car');
          }
        }
      }
    }
    loadUserVehicles();
  }, []);

  // Fetch spot data & live space_availability from Supabase DB
  useEffect(() => {
    async function fetchSpotDetails() {
      setIsLoading(true);
      try {
        if (supabase && spotId) {
          // 1. Fetch parking space
          const { data } = await supabase
            .from('parking_spaces')
            .select('*')
            .eq('id', spotId)
            .single();

          if (data) {
            const rawCarCap = Number(data.car_capacity ?? 2);
            const rawBikeCap = Number(data.bike_capacity ?? 5);
            setCarCap(rawCarCap);
            setBikeCap(rawBikeCap);

            // Fetch matching images from public.parking_images table
            const { data: imgData } = await supabase
              .from('parking_images')
              .select('image_url')
              .eq('parking_space_id', spotId);

            const dbImages: string[] = [];
            if (imgData && imgData.length > 0) {
              imgData.forEach((row: any) => {
                if (row.image_url) dbImages.push(row.image_url);
              });
            }

            if (Array.isArray(data.images)) {
              data.images.forEach((img: any) => {
                if (typeof img === 'string' && img.startsWith('http')) dbImages.push(img);
              });
            }
            if (data.image_url && typeof data.image_url === 'string') dbImages.push(data.image_url);
            if (data.cover_image && typeof data.cover_image === 'string') dbImages.push(data.cover_image);

            // Filter out PDF / compressor / merger test assets strictly
            const validPhotos = dbImages.filter((img) => {
              if (typeof img !== 'string') return false;
              const lower = img.toLowerCase();
              if (lower.includes('pdf') || lower.includes('compressor') || lower.includes('merger') || lower.includes('doc')) return false;
              return lower.includes('supabase.co/storage') || lower.includes('unsplash') || lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.webp');
            });

            const finalImages =
              validPhotos.length > 0
                ? Array.from(new Set(validPhotos))
                : ['https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'];

            // 2. Fetch live space_availability overrides
            const { data: avData } = await supabase
              .from('space_availability')
              .select('*')
              .eq('parking_space_id', spotId)
              .maybeSingle();

            if (avData) {
              setOfflineCars(Number(avData.offline_cars_occupied || 0));
              setOfflineBikes(Number(avData.offline_bikes_occupied || 0));
              setIsSpacePaused(Boolean(avData.is_blocked || avData.is_paused));
            }

            // 3. Fetch active app bookings
            const { data: bks } = await supabase
              .from('bookings')
              .select('id, vehicle_name')
              .eq('parking_space_id', spotId)
              .eq('status', 'active');

            if (bks) {
              let appCars = 0;
              let appBikes = 0;
              bks.forEach((b: any) => {
                const vName = (b.vehicle_name || '').toLowerCase();
                if (vName.includes('bike') || vName.includes('scooter') || vName.includes('activa') || vName.includes('pulsar')) {
                  appBikes++;
                } else {
                  appCars++;
                }
              });
              setActiveAppCars(appCars);
              setActiveAppBikes(appBikes);
            }

            const rate = Number(data.hourly_rate || data.price_per_hour || data.car_hourly_price || data.price || 40);

            const parsedSpot: ParkingSpot = {
              id: data.id,
              title: data.title || data.name || data.address || 'Verified Parking Space',
              description: data.description || 'Secure, covered hourly parking space with 24/7 CCTV surveillance & instant gate entry.',
              hostId: data.host_id || 'host-1',
              hostName: data.host_name || 'Verified Host',
              hourlyRate: rate,
              dailyRate: rate * 8,
              monthlyRate: rate * 160,
              location: {
                address: data.address || data.landmark || 'Bengaluru',
                city: data.city || 'Bengaluru',
                lat: Number(data.latitude ?? data.lat ?? 12.9716),
                lng: Number(data.longitude ?? data.lng ?? 77.5946),
              },
              rating: Number(data.rating || 4.9),
              totalReviews: Number(data.reviews_count || data.total_reviews || 12),
              totalSlots: rawCarCap + rawBikeCap,
              availableSlots: isSpacePaused ? 0 : Math.max(0, (rawCarCap - (activeAppCars + offlineCars)) + (rawBikeCap - (activeAppBikes + offlineBikes))),
              amenities: Array.isArray(data.amenities) ? (data.amenities as Amenity[]) : ['cctv_security', 'twenty_four_seven', 'covered'],
              images: finalImages,
              isInstantBooking: true,
              openingTime: avData?.opening_time || data.opening_time || '00:00:00',
              closingTime: avData?.closing_time || data.closing_time || '23:59:59',
              spotLevelInfo: data.landmark || 'Level 1, Slot B-12',
            };

            setSpot(parsedSpot);
          } else {
            // Fallback mock spot
            const mockSpot: ParkingSpot = {
              id: spotId,
              title: 'Verified Parking Space',
              description: 'Secure, gated hourly parking slot with 24/7 CCTV security surveillance.',
              hostId: 'host-1',
              hostName: 'ParkDady Partner',
              hourlyRate: 40,
              dailyRate: 320,
              monthlyRate: 5000,
              location: {
                address: 'Vijaya Nagar II Stage, Bengaluru',
                city: 'Bengaluru',
                lat: userGpsLocation?.lat || 12.9716,
                lng: userGpsLocation?.lng || 77.5946,
              },
              rating: 4.9,
              totalReviews: 18,
              totalSlots: 7,
              availableSlots: 7,
              amenities: ['cctv_security', 'twenty_four_seven', 'covered', 'ev_charging'],
              images: ['https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'],
              isInstantBooking: true,
              openingTime: '00:00:00',
              closingTime: '23:59:59',
              spotLevelInfo: 'Near Main Gate',
            };
            setSpot(mockSpot);
          }
        }
      } catch (err) {
        console.error('Failed to load spot details:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSpotDetails();
  }, [spotId, userGpsLocation?.lat, userGpsLocation?.lng]);

  // Recalculate duration if exact times changed
  const handleExactTimesChange = (newStart: string, newEnd: string) => {
    setExactStartTime(newStart);
    setExactEndTime(newEnd);
    try {
      const [sH, sM] = newStart.split(':').map(Number);
      const [eH, eM] = newEnd.split(':').map(Number);
      let diffMins = (eH * 60 + eM) - (sH * 60 + sM);
      if (diffMins <= 0) diffMins += 24 * 60; // next day wrap
      const hrs = Math.max(1, Math.ceil(diffMins / 60));
      setDurationHours(hrs);
    } catch (e) {}
  };

  if (isLoading || !spot) {
    return (
      <div className="w-full min-h-screen bg-white flex flex-col items-center justify-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400 mb-2 stroke-[2.5]" />
        <p className="text-xs font-black text-zinc-800">Loading Parking Spot...</p>
      </div>
    );
  }

  // Host operating schedule bounds
  const hostOpenTimeStr = spot.openingTime?.slice(0, 5) || '00:00';
  const hostCloseTimeStr = spot.closingTime?.slice(0, 5) || '23:59';
  const timeOptions = generate12HourTimeOptions(hostOpenTimeStr, hostCloseTimeStr);

  // Mandatory Normal Form Filling Validation Rule
  const isVehicleValid = vehicleNameInput.trim().length > 0 && licensePlateInput.trim().length > 0;

  // Calculate pricing & distance
  const distanceText =
    userGpsLocation?.lat && userGpsLocation?.lng
      ? calculateDistance(userGpsLocation.lat, userGpsLocation.lng, spot.location.lat, spot.location.lng)
      : '350 m away';

  const totalPrice = spot.hourlyRate * durationHours;
  const landmarkText = spot.spotLevelInfo || spot.location.city || 'Near Landmark';
  const currentImage = spot.images[activeImageIdx] || spot.images[0];

  const openScheduleText =
    spot.openingTime === '00:00:00' && spot.closingTime === '23:59:59'
      ? '24/7 Open'
      : `${format12Hour(hostOpenTimeStr)} - ${format12Hour(hostCloseTimeStr)}`;

  // Combine Selected Date & Selected Times into Local Timestamp Strings
  const startTimeIso = `${selectedDate}T${exactStartTime}:00`;
  const endTimeIso = `${selectedDate}T${exactEndTime}:00`;

  // Free slots calculation by vehicle type
  const freeCarSlots = isSpacePaused ? 0 : Math.max(0, carCap - (activeAppCars + offlineCars));
  const freeBikeSlots = isSpacePaused ? 0 : Math.max(0, bikeCap - (activeAppBikes + offlineBikes));
  const selectedTypeFreeSlots = selectedVehicleType === 'car' ? freeCarSlots : freeBikeSlots;

  // Form Filled Vehicle Object
  const userVehicle: Vehicle = {
    id: 'v_user',
    name: vehicleNameInput.trim() || 'Vehicle',
    licensePlate: licensePlateInput.trim().toUpperCase() || 'KA-01-MJ-4321',
    type: selectedVehicleType === 'car' ? 'sedan' : 'bike',
    isDefault: true,
  };

  // Final Confirmation Handler (Pay at Parking Space during Check-in)
  const handleConfirmAndPay = async () => {
    if (!isVehicleValid) return;

    setIsProcessing(true);
    try {
      const ticketCode = `PD-${Math.floor(1000 + Math.random() * 9000)}-X${Math.floor(1 + Math.random() * 9)}`;
      const bayAssignment = spot.spotLevelInfo || 'Level P1 — Slot B-12';

      // 1. Fetch valid user ID from user_profiles / profiles for Foreign Key constraint
      let userId: string | null = null;
      if (supabase) {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user?.id) {
          userId = authData.user.id;
        } else {
          // Primary query user_profiles table
          const { data: userProf } = await supabase
            .from('user_profiles')
            .select('id')
            .limit(1)
            .maybeSingle();

          if (userProf?.id) {
            userId = userProf.id;
          } else {
            // Secondary fallback profiles table
            const { data: firstProfile } = await supabase
              .from('profiles')
              .select('id')
              .limit(1)
              .maybeSingle();
            if (firstProfile?.id) userId = firstProfile.id;
          }
        }
      }

      // 2. Ensure valid UUID format for parking_space_id
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      let targetSpaceId: string | null = spot.id;

      if (!uuidRegex.test(targetSpaceId)) {
        if (supabase) {
          const { data: realSpace } = await supabase
            .from('parking_spaces')
            .select('id')
            .limit(1)
            .maybeSingle();

          if (realSpace?.id) {
            targetSpaceId = realSpace.id;
          } else {
            targetSpaceId = null;
          }
        } else {
          targetSpaceId = null;
        }
      }

      let dbBookingId: string | null = null;

      // 3. Insert into Supabase public.bookings table matching exact database schema
      if (supabase) {
        const bookingDbPayload: any = {
          ticket_code: ticketCode,
          parking_space_id: targetSpaceId,
          user_id: userId,
          vehicle_name: userVehicle.name,
          license_plate: userVehicle.licensePlate,
          start_time: startTimeIso,
          end_time: endTimeIso,
          total_amount: totalPrice,
          bay_assignment: bayAssignment,
          status: 'active',
        };

        const { data: dbData, error: dbErr } = await supabase
          .from('bookings')
          .insert([bookingDbPayload])
          .select()
          .single();

        if (dbErr) {
          console.error('Supabase public.bookings Insert Error:', dbErr.message);
        } else if (dbData) {
          dbBookingId = dbData.id;
          console.log('Successfully saved booking into Supabase DB:', dbData.id);
        }

        // Auto-save vehicle into public.vehicles table for future booking recommendations
        try {
          const { data: existingVeh } = await supabase
            .from('vehicles')
            .select('id')
            .eq('license_plate', userVehicle.licensePlate)
            .maybeSingle();

          if (!existingVeh) {
            await supabase.from('vehicles').insert({
              user_id: userId,
              name: userVehicle.name,
              license_plate: userVehicle.licensePlate,
              vehicle_type: userVehicle.type || 'sedan',
              is_default: false,
            });
          }
        } catch (vehErr) {
          console.warn('Auto-save vehicle note:', vehErr);
        }
      }

      // 4. Construct local UserBooking object
      const newBooking: UserBooking = {
        id: dbBookingId || `bk-${Math.floor(1000 + Math.random() * 9000)}`,
        ticketCode,
        spot,
        vehicle: userVehicle,
        startTime: startTimeIso,
        endTime: endTimeIso,
        totalAmount: totalPrice,
        status: 'active',
        bayAssignment,
        addOns: {
          carWash: false,
          evFastCharge: false,
        },
      };

      // Save to localStorage fallback
      const existing = JSON.parse(localStorage.getItem('parkdady_user_bookings') || '[]');
      localStorage.setItem('parkdady_user_bookings', JSON.stringify([newBooking, ...existing]));

      // Trigger rich multi-burst celebration confetti
      confetti({ particleCount: 120, spread: 100, origin: { y: 0.5 }, colors: ['#f59e0b', '#10b981', '#3b82f6', '#ec4899'] });
      setTimeout(() => {
        confetti({ particleCount: 60, angle: 60, spread: 55, origin: { x: 0 } });
        confetti({ particleCount: 60, angle: 120, spread: 55, origin: { x: 1 } });
      }, 250);

      // Set booking success state to render dedicated Booking Success Page
      setCreatedBooking(newBooking);
    } catch (err) {
      console.error('Booking submission failed:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  // DEDICATED ULTRA-COMPACT BOOKING SUCCESS PAGE (SINGLE SCREEN - NO SCROLL)
  if (createdBooking) {
    return (
      <div className="w-full min-h-screen bg-white font-[var(--font-noto-sans),Inter,sans-serif] animate-fadeIn px-4 py-6 flex flex-col items-center justify-between text-center max-w-md mx-auto">
        {/* Top Celebration Header */}
        <div className="space-y-2 pt-2">
          <div className="w-14 h-14 rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-600/20 flex items-center justify-center mx-auto ring-4 ring-emerald-50">
            <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-zinc-950 tracking-tight">
              Parking Booked Successfully!
            </h1>
            <p className="text-[11px] font-medium text-zinc-500">
              Show QR code to host upon check-in at entry.
            </p>
          </div>
        </div>

        {/* Ultra-Clean Compact Ticket Pass */}
        <div className="w-full bg-zinc-50/70 border border-zinc-200 rounded-2xl p-4 text-left space-y-3 my-2">
          {/* Header Row */}
          <div className="flex items-center justify-between pb-2.5 border-b border-zinc-200/80">
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">Ticket Pass</span>
              <span className="font-mono font-black text-amber-600 text-base">{createdBooking.ticketCode}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block">Parking Space</span>
              <span className="text-xs font-bold text-zinc-900 truncate max-w-[180px] block">{createdBooking.spot.title}</span>
            </div>
          </div>

          {/* Key Details Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase block">Booking Date</span>
              <span className="font-bold text-zinc-900">{formatReadableDate(selectedDate)}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase block">Time Window</span>
              <span className="font-bold text-zinc-900">{format12Hour(exactStartTime)} - {format12Hour(exactEndTime)}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase block">Vehicle</span>
              <span className="font-bold text-zinc-900">{createdBooking.vehicle.name}</span>
            </div>
            <div>
              <span className="text-[9px] font-bold text-zinc-400 uppercase block">License Plate</span>
              <span className="font-mono font-bold text-zinc-900">{createdBooking.vehicle.licensePlate}</span>
            </div>
          </div>

          {/* Pay at Check-in Clean Neutral Bar */}
          <div className="p-2.5 rounded-xl bg-white border border-zinc-200 text-xs font-bold text-zinc-900 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-zinc-700">
              <Wallet className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <span className="text-[11px]">Pay at space during check-in</span>
            </div>
            <span className="text-xs font-black text-zinc-950">₹{totalPrice}</span>
          </div>

          {/* Arrival Guidance */}
          <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/80 border border-zinc-200/80 text-[10px] text-zinc-500">
            <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <p className="leading-tight font-medium">
              Arrive 5 mins early ({format12Hour(exactStartTime)}) • Timer starts live upon Host QR scan at gate
            </p>
          </div>
        </div>

        {/* Compact Action Navigation Buttons */}
        <div className="w-full space-y-2 pb-2">
          <button
            onClick={() => router.push(`/active-ticket?id=${createdBooking.id}`)}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-500 text-zinc-950 font-black text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-zinc-950" />
            <span>View Ticket Pass & QR Code</span>
          </button>

          <button
            onClick={() => router.push('/bookings')}
            className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-50 text-zinc-800 font-bold text-xs border border-zinc-200 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5 text-zinc-600" />
            <span>My Bookings</span>
          </button>
        </div>
      </div>
    );
  }

  // DEDICATED FULL-SCREEN CHECKOUT PAGE VIEW WITH NORMAL FORM FILING
  if (showCheckoutView) {
    return (
      <div className="w-full min-h-screen bg-white font-[var(--font-noto-sans),Inter,sans-serif] animate-fadeIn pb-36">
        {/* Checkout Header */}
        <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200 p-4">
          <div className="max-w-xl mx-auto flex items-center justify-between">
            <button
              onClick={() => setShowCheckoutView(false)}
              className="p-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-zinc-950 transition-all cursor-pointer border border-zinc-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-black text-zinc-950">Pay & Park Checkout</h1>
            <div className="w-9" />
          </div>
        </div>

        <div className="max-w-xl mx-auto px-5 pt-6 space-y-5">
          {/* Spot Summary */}
          <div className="p-4 rounded-xl border border-zinc-200 space-y-1">
            <span className="text-xs font-medium text-zinc-500 block">Selected space</span>
            <h2 className="text-base font-black text-zinc-950">{spot.title}</h2>
            <p className="text-xs text-zinc-600 font-medium">Landmark: {landmarkText}</p>
          </div>

          {/* Select Vehicle Type */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-zinc-700 block">Select vehicle type</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedVehicleType('car')}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 text-xs font-black ${
                  selectedVehicleType === 'car'
                    ? 'bg-amber-400 text-zinc-950 border-amber-400 shadow-sm'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                <Car className="w-4 h-4 text-zinc-950" />
                <span>Car ({freeCarSlots} Slots)</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedVehicleType('bike')}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 text-xs font-black ${
                  selectedVehicleType === 'bike'
                    ? 'bg-amber-400 text-zinc-950 border-amber-400 shadow-sm'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                <Bike className="w-4 h-4 text-zinc-950" />
                <span>Bike ({freeBikeSlots} Slots)</span>
              </button>
            </div>
          </div>

          {/* NORMAL FORM FILING FOR VEHICLE DETAILS */}
          <div className="space-y-3 p-4 rounded-xl border border-zinc-200">
            <span className="text-xs font-bold text-zinc-900 block">Vehicle Information</span>

            {/* Saved Garage Vehicles Quick Select Pills */}
            {savedGarageVehicles.length > 0 && (
              <div className="space-y-1.5 pb-1">
                <span className="text-[11px] font-semibold text-zinc-500 block">
                  Select saved vehicle from garage
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {savedGarageVehicles.map((v) => {
                    const isSelected =
                      vehicleNameInput.trim().toLowerCase() === v.name.trim().toLowerCase() &&
                      licensePlateInput.trim().toUpperCase() === v.licensePlate.trim().toUpperCase();

                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setVehicleNameInput(v.name);
                          setLicensePlateInput(v.licensePlate);
                          setSelectedVehicleType(v.type === 'bike' ? 'bike' : 'car');
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-zinc-950 text-white shadow-xs'
                            : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        <Car className="w-3.5 h-3.5" />
                        <span>{v.name} ({v.licensePlate})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div>
                <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
                  Vehicle Model / Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={vehicleNameInput}
                  onChange={(e) => setVehicleNameInput(e.target.value)}
                  placeholder="e.g. Honda City / Swift / Pulsar"
                  className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold text-zinc-950 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
                  License Plate Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={licensePlateInput}
                  onChange={(e) => setLicensePlateInput(e.target.value.toUpperCase())}
                  placeholder="e.g. KA-01-MJ-4321"
                  className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-mono font-bold text-zinc-950 focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>
          </div>


          {/* Pay at Parking Space Note */}
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-950 flex items-center gap-2">
            <Wallet className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Pay ₹{totalPrice} at parking space during check-in</span>
          </div>

          {/* Reserved Duration & Price Breakdown */}
          <div className="p-4 rounded-xl border border-zinc-200 space-y-3 text-xs font-medium">
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 font-medium">Reserved window</span>
              <span className="font-bold text-zinc-950">
                {formatReadableDate(selectedDate)} ({format12Hour(exactStartTime)} - {format12Hour(exactEndTime)})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 font-medium">Rate breakdown</span>
              <span className="font-mono font-bold text-zinc-950">₹{spot.hourlyRate} / hr × {durationHours} hrs</span>
            </div>
            <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-700">Total price</span>
              <span className="text-xl font-black text-zinc-950">₹{totalPrice}</span>
            </div>
          </div>

          {/* Neutral Arrival Guidance */}
          <div className="flex items-center gap-2 p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600">
            <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
            <p className="text-[11px] font-medium leading-tight">
              Arrive 5 mins early ({format12Hour(exactStartTime)}) • Timer starts live upon Host QR scan at gate
            </p>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-zinc-200 p-4 shadow-xl">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-zinc-500 block">Total price</span>
              <div className="flex items-baseline gap-1">
                <span className="text-xl sm:text-2xl font-black text-zinc-950">₹{totalPrice}</span>
                <span className="text-xs text-zinc-500 font-semibold">for {durationHours} hrs</span>
              </div>
            </div>

            <button
              onClick={handleConfirmAndPay}
              disabled={isProcessing || !isVehicleValid}
              className="flex-1 max-w-xs py-3.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-zinc-950 font-black text-sm shadow-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-zinc-950" />
                  <span>Reserving...</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 text-zinc-950" />
                  <span>Reserve & Pay at Entry - ₹{totalPrice}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ULTRA-CLEAN & MINIMAL SPOT DETAILS VIEW
  return (
    <div className="w-full min-h-screen bg-white pb-36 font-[var(--font-noto-sans),Inter,sans-serif]">
      {/* 1. HERO IMAGE */}
      <div className="relative w-full h-72 sm:h-96 bg-zinc-100 rounded-b-3xl overflow-hidden shadow-xs">
        <img
          src={currentImage}
          alt={spot.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80';
          }}
        />

        {/* Floating Back Arrow */}
        <button
          onClick={() => router.back()}
          className="absolute top-5 left-5 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md hover:bg-white text-zinc-950 flex items-center justify-center transition-all cursor-pointer shadow-sm border border-zinc-200 active:scale-95"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </button>

        {/* Floating Share Button */}
        <button
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: spot.title, url: window.location.href });
            } else {
              navigator.clipboard.writeText(window.location.href);
              alert('Link copied!');
            }
          }}
          className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md hover:bg-white text-zinc-950 flex items-center justify-center transition-all cursor-pointer shadow-sm border border-zinc-200 active:scale-95"
        >
          <Share2 className="w-4 h-4 text-zinc-800" />
        </button>

        {/* Image Pagination Dots */}
        {spot.images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-white/80 backdrop-blur-md px-3 py-1 rounded-full border border-zinc-200">
            {spot.images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIdx(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeImageIdx === idx ? 'w-5 bg-amber-400' : 'w-2 bg-zinc-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 2. SPOT DETAILS & TIME PICKER */}
      <div className="max-w-xl mx-auto px-5 pt-6 space-y-5 animate-fadeIn">
        {/* Title & Rating */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-zinc-700 bg-zinc-50 px-3 py-1 rounded-xl border border-zinc-200 inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-500" />
              <span>Landmark: {landmarkText}</span>
            </span>

            <div className="inline-flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-xl border border-emerald-200">
              <Star className="w-3.5 h-3.5 text-emerald-600 fill-emerald-500" />
              <span className="text-xs font-black text-emerald-950">{spot.rating}</span>
            </div>
          </div>

          <h1 className="text-2xl font-black text-zinc-950 tracking-tight">
            {spot.title}
          </h1>

          {/* GPS Distance Badge */}
          <div className="flex items-center gap-2 pt-1 text-xs">
            <div className="flex items-center gap-1 font-bold text-zinc-600 bg-zinc-100 px-2.5 py-1 rounded-lg border border-zinc-200">
              <Navigation className="w-3.5 h-3.5 fill-zinc-400 text-zinc-500" />
              <span>{distanceText}</span>
            </div>
          </div>
        </div>

        {/* Hourly Rate & Real-Time Availability Bar */}
        <div className="py-4 border-y border-zinc-100 flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-zinc-500 block">Hourly rate</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-zinc-950">₹{spot.hourlyRate}</span>
              <span className="text-xs font-medium text-zinc-500">/ hr</span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-medium text-zinc-500 block">Live availability</span>
            {isSpacePaused ? (
              <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-lg border border-red-200">
                PAUSED (Walk-in Only)
              </span>
            ) : (
              <div className="flex items-center gap-1.5 justify-end">
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
                  <Car className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{freeCarSlots} Free</span>
                </span>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
                  <Bike className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{freeBikeSlots} Free</span>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Host Operating Schedule Display */}
        <div className="flex items-center justify-between text-xs font-bold text-zinc-800 bg-zinc-50 p-3.5 rounded-xl border border-zinc-200">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Host Operating Schedule:</span>
          </div>
          <span className="font-mono text-zinc-950 font-black bg-white px-2.5 py-1 rounded-lg border border-zinc-200">
            {openScheduleText}
          </span>
        </div>

        {/* TIME & DATE PICKER CARD */}
        <div className="space-y-3 p-4 rounded-xl border border-zinc-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-900">Select Date & Time</span>
            <span className="text-xs font-bold text-amber-600">{durationHours} hrs</span>
          </div>

          {/* Date Selector Pills */}
          <div className="space-y-1 pt-1">
            <label className="text-[11px] font-semibold text-zinc-500 block">Date</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedDate(todayStr)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selectedDate === todayStr
                    ? 'bg-amber-400 text-zinc-950 border-amber-400 shadow-xs'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                Today ({formatReadableDate(todayStr)})
              </button>

              <button
                type="button"
                onClick={() => setSelectedDate(tomorrowStr)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                  selectedDate === tomorrowStr
                    ? 'bg-amber-400 text-zinc-950 border-amber-400 shadow-xs'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-300'
                }`}
              >
                Tomorrow ({formatReadableDate(tomorrowStr)})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="text-[11px] font-semibold text-zinc-500 block mb-1">Entry</label>
              <select
                value={exactStartTime}
                onChange={(e) => handleExactTimesChange(e.target.value, exactEndTime)}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold text-zinc-950 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {timeOptions.map((opt) => (
                  <option key={`start-${opt.value}`} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-500 block mb-1">Exit</label>
              <select
                value={exactEndTime}
                onChange={(e) => handleExactTimesChange(exactStartTime, e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs font-bold text-zinc-950 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {timeOptions.map((opt) => (
                  <option key={`end-${opt.value}`} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SEPARATE NEUTRAL ARRIVAL GUIDANCE SECTION */}
        <div className="flex items-center gap-2 p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-600">
          <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
          <p className="text-[11px] font-medium leading-tight">
            Arrive 5 mins early ({format12Hour(exactStartTime)}) • Timer starts live upon Host QR scan at gate
          </p>
        </div>
      </div>

      {/* STICKY BOTTOM ACTION BAR */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-zinc-200 p-4 shadow-xl">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-medium text-zinc-500 block">Total price</span>
            <div className="flex items-baseline gap-1">
              <span className="text-xl sm:text-2xl font-black text-zinc-950">₹{totalPrice}</span>
              <span className="text-xs text-zinc-500 font-semibold">for {durationHours} hrs</span>
            </div>
          </div>

          {isSpacePaused || selectedTypeFreeSlots === 0 ? (
            <button
              disabled
              className="flex-1 max-w-xs py-3.5 rounded-xl bg-zinc-100 text-zinc-400 font-bold text-sm cursor-not-allowed text-center border border-zinc-200"
            >
              <span>{isSpacePaused ? 'Space Paused' : 'Slots Full'}</span>
            </button>
          ) : (
            <button
              onClick={() => setShowCheckoutView(true)}
              className="flex-1 max-w-xs py-3.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-zinc-950 font-black text-sm shadow-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-zinc-950" />
              <span>Pay & Park - ₹{totalPrice}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
