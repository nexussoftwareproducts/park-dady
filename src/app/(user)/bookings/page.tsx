'use client';

import React, { useState, useEffect } from 'react';
import { UserBooking } from '@/features/user/types/user';
import { QrCode, Calendar, MapPin, Inbox, Loader2, Navigation, Car, Wallet, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

// Helper to format date cleanly (e.g. "Mon, Aug 10, 2026")
function formatDateWindow(isoString: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return isoString;
  }
}

// Helper to format 12-hour time cleanly (e.g. "09:00 AM")
function formatTimeWindow(isoString: string): string {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) {
      // If raw time string like "09:00"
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

export default function BookingsPage() {
  const [bookings, setBookings] = useState<UserBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');

  useEffect(() => {
    async function fetchUserBookings() {
      setIsLoading(true);
      try {
        if (supabase) {
          // Fetch real-time DB records directly from public.bookings
          const { data, error } = await supabase
            .from('bookings')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) {
            console.warn('Supabase bookings query note:', error.message);
          }

          if (data && data.length > 0) {
            // Also fetch space details for title mapping
            const spaceIds = data.map((b: any) => b.parking_space_id).filter(Boolean);
            let spacesMap: Record<string, any> = {};

            if (spaceIds.length > 0) {
              const { data: spacesData } = await supabase
                .from('parking_spaces')
                .select('*')
                .in('id', spaceIds);

              if (spacesData) {
                spacesData.forEach((sp: any) => {
                  spacesMap[sp.id] = sp;
                });
              }
            }

            const mapped: UserBooking[] = data.map((dbBooking: any) => {
              const space = dbBooking.parking_space_id ? spacesMap[dbBooking.parking_space_id] : null;

              return {
                id: dbBooking.id,
                ticketCode: dbBooking.ticket_code,
                spot: {
                  id: dbBooking.parking_space_id || 'spot_db',
                  title: space?.title || space?.name || space?.address || 'Verified Parking Space',
                  description: space?.description || 'Secure hourly parking space',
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

            setBookings(mapped);
            setIsLoading(false);
            return;
          }
        }

        // Local storage fallback if offline
        const saved = localStorage.getItem('parkdady_user_bookings');
        if (saved) {
          setBookings(JSON.parse(saved));
        }
      } catch (err) {
        console.error('Error fetching bookings from Supabase:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchUserBookings();
  }, []);

  // Filter bookings by active tab status
  const filteredBookings = bookings.filter((b) => {
    const s = (b.status || 'active').toLowerCase();
    if (activeTab === 'upcoming') return s === 'active' || s === 'upcoming';
    if (activeTab === 'completed') return s === 'completed';
    if (activeTab === 'cancelled') return s === 'cancelled';
    return true;
  });

  if (isLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-2 stroke-[2.5]" />
        <p className="text-xs font-black text-zinc-700">Loading Reservations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fadeIn font-[var(--font-noto-sans),Inter,sans-serif] max-w-xl mx-auto pt-2">
      {/* TOP FILTER SWITCHER TABS (UPCOMING | COMPLETED | CANCELLED) */}
      <div className="grid grid-cols-3 gap-1 bg-zinc-100/80 p-1 rounded-2xl border border-zinc-200">
        <button
          type="button"
          onClick={() => setActiveTab('upcoming')}
          className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeTab === 'upcoming'
              ? 'bg-amber-400 text-zinc-950 shadow-xs'
              : 'text-zinc-600 hover:text-zinc-950'
          }`}
        >
          Upcoming ({bookings.filter((b) => (b.status || 'active').toLowerCase() === 'active').length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('completed')}
          className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeTab === 'completed'
              ? 'bg-amber-400 text-zinc-950 shadow-xs'
              : 'text-zinc-600 hover:text-zinc-950'
          }`}
        >
          Completed ({bookings.filter((b) => (b.status || '').toLowerCase() === 'completed').length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('cancelled')}
          className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
            activeTab === 'cancelled'
              ? 'bg-amber-400 text-zinc-950 shadow-xs'
              : 'text-zinc-600 hover:text-zinc-950'
          }`}
        >
          Cancelled ({bookings.filter((b) => (b.status || '').toLowerCase() === 'cancelled').length})
        </button>
      </div>

      {/* BOOKINGS LIST */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-3xl p-10 text-center space-y-3 shadow-xs">
          <Inbox className="w-8 h-8 text-zinc-300 mx-auto" />
          <h3 className="text-sm font-black text-zinc-950">No {activeTab} bookings</h3>
          <p className="text-xs text-zinc-500 max-w-xs mx-auto">
            You don't have any {activeTab} parking reservations at the moment.
          </p>
          {activeTab === 'upcoming' && (
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-zinc-950 text-xs font-black shadow-xs transition-all"
            >
              <span>Book a Parking Spot</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-xs space-y-3 hover:border-zinc-300 transition-all"
            >
              {/* Ticket Code & Space Title */}
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-zinc-100">
                <div>
                  <span className="text-[10px] font-mono font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {booking.ticketCode}
                  </span>
                  <h3 className="text-sm font-black text-zinc-950 pt-1.5">{booking.spot.title}</h3>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-base font-black text-zinc-950 block">₹{booking.totalAmount}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Pay at Entry
                  </span>
                </div>
              </div>

              {/* Schedule & Vehicle Information */}
              <div className="grid grid-cols-2 gap-2 text-xs font-medium">
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase block">Booking Date</span>
                  <span className="font-bold text-zinc-900">{formatDateWindow(booking.startTime)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase block">Time Window</span>
                  <span className="font-bold text-zinc-900">
                    {formatTimeWindow(booking.startTime)} - {formatTimeWindow(booking.endTime)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase block">Vehicle</span>
                  <span className="font-bold text-zinc-900">{booking.vehicle.name}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 uppercase block">License Plate</span>
                  <span className="font-mono font-bold text-zinc-900">{booking.vehicle.licensePlate}</span>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-zinc-500">{booking.bayAssignment}</span>

                <Link
                  href={`/active-ticket?id=${booking.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-zinc-950 text-xs font-black transition-all cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>View Pass & QR</span>
                  <ArrowRight className="w-3 h-3 text-zinc-950" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
