'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { UserBooking } from '@/features/user/types/user';
import { QrCode, Clock, CheckCircle2, Navigation, Loader2, ArrowLeft, ShieldCheck, AlertTriangle, Layers } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { supabase } from '@/lib/supabase';

// Helper to format 12-hour time (e.g. "09:00 AM")
function format12HourTime(isoString: string): string {
  if (!isoString) return '09:00 AM';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) {
      const parts = isoString.split(':');
      let h = parseInt(parts[0], 10);
      const m = parts[1] || '00';
      if (!isNaN(h)) {
        const period = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        return `${h.toString().padStart(2, '0')}:${m} ${period}`;
      }
      return isoString;
    }
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) {
    return isoString;
  }
}

// Helper to format HH:MM:SS timer
function formatHHMMSS(totalSeconds: number): { formatted: string; isOvertime: boolean } {
  const isOvertime = totalSeconds < 0;
  const absSecs = Math.abs(totalSeconds);
  const hrs = Math.floor(absSecs / 3600);
  const mins = Math.floor((absSecs % 3600) / 60);
  const secs = absSecs % 60;

  const timeStr = `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  return {
    formatted: isOvertime ? `+${timeStr}` : timeStr,
    isOvertime,
  };
}

function ActiveTicketContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedBookingId = searchParams.get('id');

  const [allActiveBookings, setAllActiveBookings] = useState<UserBooking[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  // Active selected booking state
  const activeBooking = allActiveBookings[selectedIndex] || null;
  const [bookingStatus, setBookingStatus] = useState<string>('active');
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(7200);

  useEffect(() => {
    async function loadActiveBookings() {
      setIsLoading(true);
      try {
        if (supabase) {
          const { data, error } = await supabase
            .from('bookings')
            .select('*, parking_spaces(*)')
            .in('status', ['active', 'checked_in', 'completed'])
            .order('created_at', { ascending: false });

          if (data && data.length > 0) {
            const mapped: UserBooking[] = data.map((dbBooking: any) => {
              const space = dbBooking.parking_spaces;

              return {
                id: dbBooking.id,
                ticketCode: dbBooking.ticket_code,
                spot: {
                  id: dbBooking.parking_space_id || 'spot_db',
                  title: space?.title || space?.name || space?.address || 'Verified Parking Space',
                  description: space?.description || 'Secure hourly parking spot',
                  hostId: space?.host_profile_id || 'host_1',
                  hostName: 'Verified Host',
                  hourlyRate: Number(space?.hourly_price || space?.hourly_rate || 40),
                  dailyRate: Number(space?.daily_price || 320),
                  monthlyRate: Number(space?.monthly_price || 5000),
                  location: {
                    address: space?.address || space?.landmark || 'Bengaluru',
                    city: space?.city || 'Bengaluru',
                    lat: Number(space?.latitude || 12.9716),
                    lng: Number(space?.longitude || 77.5946),
                  },
                  rating: 4.9,
                  totalReviews: 12,
                  totalSlots: 10,
                  availableSlots: 4,
                  amenities: space?.amenities || ['cctv_security', 'covered'],
                  images: Array.isArray(space?.images) ? space.images : ['https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'],
                  isInstantBooking: true,
                },
                vehicle: {
                  id: 'v1',
                  name: dbBooking.vehicle_name || 'Vehicle',
                  licensePlate: dbBooking.license_plate || 'KA-01-MJ-4321',
                  type: 'sedan' as const,
                  isDefault: true,
                },
                startTime: dbBooking.start_time,
                endTime: dbBooking.end_time,
                totalAmount: Number(dbBooking.total_amount || 80),
                status: dbBooking.status || 'active',
                bayAssignment: dbBooking.bay_assignment || 'Level P1 — Slot B-12',
                addOns: { carWash: false, evFastCharge: false },
              };
            });

            setAllActiveBookings(mapped);

            if (requestedBookingId) {
              const reqIdx = mapped.findIndex((b) => b.id === requestedBookingId);
              if (reqIdx !== -1) {
                setSelectedIndex(reqIdx);
              }
            }

            setIsLoading(false);
            return;
          }
        }

        // Fallback to localStorage
        const saved = localStorage.getItem('parkdady_user_bookings');
        if (saved) {
          const parsed: UserBooking[] = JSON.parse(saved);
          setAllActiveBookings(parsed);
        }
      } catch (err) {
        console.error('Error loading active bookings:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadActiveBookings();
  }, [requestedBookingId]);

  // Sync active booking timing when selectedIndex or activeBooking changes
  useEffect(() => {
    if (!activeBooking) return;

    const currentStatus = activeBooking.status || 'active';
    setBookingStatus(currentStatus);

    const startMs = new Date(activeBooking.startTime).getTime();
    const endMs = new Date(activeBooking.endTime).getTime();
    const durationSecs = Math.max(3600, Math.floor((endMs - startMs) / 1000));

    if (currentStatus === 'checked_in') {
      const diffMs = endMs - Date.now();
      setTimeLeftSeconds(Math.floor(diffMs / 1000));
    } else {
      setTimeLeftSeconds(durationSecs);
    }
  }, [activeBooking]);

  // Real-time Supabase Database Subscription & Polling for selected booking
  useEffect(() => {
    if (!activeBooking || !supabase) return;

    const channel = supabase
      .channel(`booking-status-${activeBooking.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bookings',
          filter: `id=eq.${activeBooking.id}`,
        },
        (payload: any) => {
          if (payload.new) {
            setBookingStatus(payload.new.status);
            if (payload.new.status === 'checked_in' && payload.new.end_time) {
              const diffMs = new Date(payload.new.end_time).getTime() - Date.now();
              setTimeLeftSeconds(Math.floor(diffMs / 1000));
            }
          }
        }
      )
      .subscribe();

    const pollInterval = setInterval(async () => {
      if (!supabase) return;
      const { data } = await supabase
        .from('bookings')
        .select('status, end_time')
        .eq('id', activeBooking.id)
        .maybeSingle();

      if (data) {
        setBookingStatus(data.status);
        if (data.status === 'checked_in' && data.end_time) {
          const diffMs = new Date(data.end_time).getTime() - Date.now();
          setTimeLeftSeconds(Math.floor(diffMs / 1000));
        }
      }
    }, 3000);

    return () => {
      if (supabase) supabase.removeChannel(channel);
      clearInterval(pollInterval);
    };
  }, [activeBooking]);

  // Live countdown timer ticking every second when checked in
  const hasScannedEntry = bookingStatus === 'checked_in';

  useEffect(() => {
    if (!hasScannedEntry) return;

    const timer = setInterval(() => {
      setTimeLeftSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [hasScannedEntry]);

  if (isLoading) {
    return (
      <div className="w-full min-h-screen bg-white flex flex-col items-center justify-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-2 stroke-[2.5]" />
        <p className="text-xs font-bold text-zinc-700">Connecting Digital Gate Passes...</p>
      </div>
    );
  }

  if (!activeBooking) {
    return (
      <div className="w-full min-h-screen bg-white font-[var(--font-noto-sans),Inter,sans-serif] px-4 py-8 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
        <div className="w-14 h-14 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center mx-auto text-zinc-400">
          <QrCode className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-base font-bold text-zinc-950">No Active Ticket Passes</h2>
          <p className="text-xs text-zinc-500 max-w-xs mx-auto mt-1">
            Reserve a spot nearby to generate your digital gate pass.
          </p>
        </div>
        <Link
          href="/explore"
          className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-zinc-950 text-xs font-bold shadow-xs transition-all"
        >
          Book a Parking Spot
        </Link>
      </div>
    );
  }

  // If host marked completed
  if (bookingStatus === 'completed') {
    return (
      <div className="w-full min-h-screen bg-white font-[var(--font-noto-sans),Inter,sans-serif] animate-fadeIn px-4 py-6 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
        <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md ring-4 ring-emerald-50">
          <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-zinc-950">Parking Session Completed</h1>
          <p className="text-xs text-zinc-500 mt-1">
            Thank you for parking with Park Dady! Gate barrier opened cleanly.
          </p>
        </div>
        <div className="w-full bg-zinc-50 border border-zinc-200 rounded-xl p-3 text-xs font-medium text-zinc-900 space-y-1.5">
          <div className="flex justify-between">
            <span className="text-zinc-500">Ticket Code:</span>
            <span className="font-mono text-amber-600 font-bold">{activeBooking.ticketCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">Space:</span>
            <span className="font-semibold">{activeBooking.spot.title}</span>
          </div>
        </div>
        <Link
          href="/bookings"
          className="w-full py-2.5 rounded-xl bg-zinc-950 text-white font-bold text-xs text-center block"
        >
          View Reservation History
        </Link>
      </div>
    );
  }

  // QR Code Visibility Lifecycle:
  const is15MinOrOvertime = timeLeftSeconds <= 900;
  const showQrCode = !hasScannedEntry || is15MinOrOvertime;
  const qrTypeLabel = !hasScannedEntry
    ? 'Entry Pass QR'
    : is15MinOrOvertime
    ? 'Exit Pass QR'
    : 'Parking Active';

  // Construct dynamic QR Code payload JSON for host gate scanner
  const qrPayload = JSON.stringify({
    ticketCode: activeBooking.ticketCode,
    bookingId: activeBooking.id,
    type: !hasScannedEntry ? 'ENTRY' : 'EXIT',
    licensePlate: activeBooking.vehicle?.licensePlate || 'KA-01-MJ-4321',
    vehicleName: activeBooking.vehicle?.name || 'Car',
    spotTitle: activeBooking.spot?.title,
    bayAssignment: activeBooking.bayAssignment,
    startTime: activeBooking.startTime,
    endTime: activeBooking.endTime,
  });

  const { formatted: timerFormatted, isOvertime } = formatHHMMSS(timeLeftSeconds);

  return (
    <div className="w-full min-h-screen bg-white font-[var(--font-noto-sans),Inter,sans-serif] animate-fadeIn px-4 py-3 flex flex-col items-center justify-between text-center max-w-md mx-auto">
      {/* Top Navigation Bar */}
      <div className="w-full flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => router.back()}
          className="p-1.5 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-zinc-950 transition-all cursor-pointer border border-zinc-200"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold text-zinc-950">Digital Gate Pass</span>
        <div className="w-8" />
      </div>

      {/* Multiple Passes Switcher Tabs */}
      {allActiveBookings.length > 1 && (
        <div className="w-full bg-zinc-100/90 p-1 rounded-xl border border-zinc-200 my-1.5 flex items-center gap-1 overflow-x-auto">
          {allActiveBookings.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`flex-1 py-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1 ${
                selectedIndex === idx
                  ? 'bg-amber-400 text-zinc-950 shadow-xs'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              <Layers className="w-3 h-3 shrink-0" />
              <span>Pass {idx + 1}: {b.ticketCode}</span>
            </button>
          ))}
        </div>
      )}

      {/* Compact Ticket Pass Card */}
      <div className="w-full bg-white border border-zinc-200 rounded-2xl p-3.5 text-left shadow-xs space-y-2.5 my-1.5">
        {/* Pass Header */}
        <div className="flex items-center justify-between pb-2 border-b border-zinc-100">
          <div>
            <span className="text-[10px] font-semibold text-zinc-400 block">Ticket Code</span>
            <span className="font-mono font-bold text-amber-600 text-sm sm:text-base">{activeBooking.ticketCode}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] font-semibold text-zinc-400 block">Time Window</span>
            <span className="text-xs font-bold text-zinc-900 block">
              {format12HourTime(activeBooking.startTime)} - {format12HourTime(activeBooking.endTime)}
            </span>
          </div>
        </div>

        {/* QR Code Section */}
        {showQrCode ? (
          <div className="flex flex-col items-center justify-center py-1">
            <div className="p-2.5 bg-white rounded-xl border border-zinc-200 shadow-2xs flex flex-col items-center">
              <QRCodeSVG
                value={qrPayload}
                size={120}
                bgColor="#FFFFFF"
                fgColor="#09090b"
                level="H"
                includeMargin={false}
              />
            </div>
            <span className="text-[10px] font-medium text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 mt-2">
              {qrTypeLabel}
            </span>
          </div>
        ) : (
          <div className="py-5 px-3 bg-emerald-50/60 border border-emerald-200 rounded-xl text-center space-y-1.5">
            <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-emerald-950">Vehicle Checked In & Parked</h4>
            <p className="text-[10px] font-medium text-emerald-800 leading-tight">
              QR Code hidden while parked. Exit QR Code will automatically re-appear 15 minutes before time ends.
            </p>
          </div>
        )}

        {/* Timer Bar */}
        <div className="p-2 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1 text-zinc-600">
            <Clock className={`w-3.5 h-3.5 ${isOvertime ? 'text-rose-500 animate-pulse' : 'text-amber-500'}`} />
            <span className="text-[11px] font-medium">
              {!hasScannedEntry ? 'Reserved Duration:' : isOvertime ? 'Extra Overtime:' : 'Time Remaining:'}
            </span>
          </div>
          <span
            className={`font-mono font-bold text-xs sm:text-sm ${
              isOvertime ? 'text-rose-600' : 'text-zinc-950'
            }`}
          >
            {timerFormatted}
          </span>
        </div>

        {/* Guidance Note */}
        {!hasScannedEntry ? (
          <p className="text-[10px] text-zinc-500 font-medium text-center leading-tight">
            ⚡ Show Entry QR to Host upon arrival. Timer starts live once Host scans at gate.
          </p>
        ) : isOvertime ? (
          <div className="flex items-center gap-1.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-[10px] font-medium">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
            <span>Overtime extra minutes active. Scan Exit QR with Host to complete check-out.</span>
          </div>
        ) : null}
      </div>

      {/* Navigation Buttons */}
      <div className="w-full space-y-2 pb-2">
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${activeBooking.spot.location.lat},${activeBooking.spot.location.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-zinc-950 font-bold text-xs shadow-xs flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
        >
          <Navigation className="w-3.5 h-3.5 fill-zinc-950 stroke-none" />
          <span>Open Directions in Google Maps</span>
        </a>

        <Link
          href="/bookings"
          className="w-full py-2 rounded-xl bg-white hover:bg-zinc-50 text-zinc-700 font-semibold text-xs border border-zinc-200 flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer block text-center"
        >
          My Bookings
        </Link>
      </div>
    </div>
  );
}

export default function ActiveTicketPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full min-h-screen bg-white flex flex-col items-center justify-center font-[var(--font-noto-sans),Inter,sans-serif]">
          <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-2 stroke-[2.5]" />
          <p className="text-xs font-bold text-zinc-700">Connecting Digital Gate Passes...</p>
        </div>
      }
    >
      <ActiveTicketContent />
    </Suspense>
  );
}
