'use client';

import React, { useState, useEffect } from 'react';
import { Car, Bike, Plus, Minus, Power, Loader2, CheckCircle2, ShieldAlert, Clock } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface HostAvailabilityManagerProps {
  spaceId: string;
  carCapacity: number;
  bikeCapacity: number;
  onUpdateSuccess?: () => void;
}

export const HostAvailabilityManager: React.FC<HostAvailabilityManagerProps> = ({
  spaceId,
  carCapacity = 2,
  bikeCapacity = 5,
  onUpdateSuccess,
}) => {
  const [offlineCars, setOfflineCars] = useState<number>(0);
  const [offlineBikes, setOfflineBikes] = useState<number>(0);
  const [activeAppCars, setActiveAppCars] = useState<number>(0);
  const [activeAppBikes, setActiveAppBikes] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  
  // Host Operating Hours Controls
  const [openingTime, setOpeningTime] = useState<string>('00:00');
  const [closingTime, setClosingTime] = useState<string>('23:59');
  const [is24Hours, setIs24Hours] = useState<boolean>(true);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Fetch live space_availability & active bookings from Supabase
  useEffect(() => {
    async function loadAvailabilityData() {
      setIsLoading(true);
      try {
        if (supabase && spaceId && spaceId !== 'local_1') {
          // 1. Fetch space_availability row
          const { data: avData } = await supabase
            .from('space_availability')
            .select('*')
            .eq('parking_space_id', spaceId)
            .maybeSingle();

          if (avData) {
            setOfflineCars(Number(avData.offline_cars_occupied || 0));
            setOfflineBikes(Number(avData.offline_bikes_occupied || 0));
            setIsPaused(Boolean(avData.is_blocked || avData.is_paused));

            if (avData.opening_time) {
              const openStr = avData.opening_time.slice(0, 5);
              setOpeningTime(openStr);
            }
            if (avData.closing_time) {
              const closeStr = avData.closing_time.slice(0, 5);
              setClosingTime(closeStr);
            }
            if (avData.opening_time === '00:00:00' && avData.closing_time === '23:59:59') {
              setIs24Hours(true);
            } else if (avData.opening_time && avData.closing_time) {
              setIs24Hours(false);
            }
          }

          // 2. Fetch active app bookings count
          const { data: bks } = await supabase
            .from('bookings')
            .select('id, vehicle_name')
            .eq('parking_space_id', spaceId)
            .eq('status', 'active');

          if (bks) {
            let appCars = 0;
            let appBikes = 0;
            bks.forEach((b: any) => {
              const name = (b.vehicle_name || '').toLowerCase();
              if (name.includes('bike') || name.includes('scooter') || name.includes('activa') || name.includes('pulsar')) {
                appBikes++;
              } else {
                appCars++;
              }
            });
            setActiveAppCars(appCars);
            setActiveAppBikes(appBikes);
          }
        }
      } catch (err) {
        console.warn('Error loading space availability:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadAvailabilityData();
  }, [spaceId]);

  // Net available slots calculation logic
  const netAvailableCars = isPaused ? 0 : Math.max(0, carCapacity - (activeAppCars + offlineCars));
  const netAvailableBikes = isPaused ? 0 : Math.max(0, bikeCapacity - (activeAppBikes + offlineBikes));

  // Save changes to Supabase DB
  const saveAvailabilityState = async (
    newOfflineCars: number,
    newOfflineBikes: number,
    newIsPaused: boolean,
    newOpenTime?: string,
    newCloseTime?: string
  ) => {
    setIsSaving(true);
    setSuccessMsg('');
    try {
      if (supabase && spaceId && spaceId !== 'local_1') {
        const totalSlotsCount = carCapacity + bikeCapacity;
        const totalNetAvailable = Math.max(0, (carCapacity - (activeAppCars + newOfflineCars)) + (bikeCapacity - (activeAppBikes + newOfflineBikes)));
        
        await supabase.from('space_availability').upsert(
          [
            {
              parking_space_id: spaceId,
              offline_cars_occupied: newOfflineCars,
              offline_bikes_occupied: newOfflineBikes,
              total_slots: totalSlotsCount,
              available_slots: newIsPaused ? 0 : totalNetAvailable,
              is_blocked: newIsPaused,
              opening_time: (newOpenTime || openingTime) + ':00',
              closing_time: (newCloseTime || closingTime) + ':00',
              updated_at: new Date().toISOString(),
            },
          ],
          { onConflict: 'parking_space_id' }
        );
      }

      setSuccessMsg('Live Availability & Schedule Updated!');
      if (onUpdateSuccess) onUpdateSuccess();
    } catch (err) {
      console.error('Failed to save availability:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateOfflineCars = (delta: number) => {
    const updated = Math.max(0, Math.min(carCapacity, offlineCars + delta));
    setOfflineCars(updated);
    saveAvailabilityState(updated, offlineBikes, isPaused);
  };

  const handleUpdateOfflineBikes = (delta: number) => {
    const updated = Math.max(0, Math.min(bikeCapacity, offlineBikes + delta));
    setOfflineBikes(updated);
    saveAvailabilityState(offlineCars, updated, isPaused);
  };

  const handleTogglePaused = () => {
    const updated = !isPaused;
    setIsPaused(updated);
    saveAvailabilityState(offlineCars, offlineBikes, updated);
  };

  if (isLoading) {
    return (
      <div className="p-6 text-center text-xs font-bold text-zinc-500 bg-white rounded-3xl border border-zinc-200">
        <Loader2 className="w-6 h-6 animate-spin text-amber-500 mx-auto mb-2" />
        <span>Loading Live Bay Status...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-5 border border-zinc-200/90 shadow-sm space-y-5 font-[var(--font-noto-sans),Inter,sans-serif]">
      {/* Total Capacity Summary Bar */}
      <div className="p-3.5 rounded-2xl bg-zinc-950 text-white flex items-center justify-between shadow-md">
        <div>
          <span className="text-[10px] font-black uppercase text-amber-400 block tracking-wider">Total Space Capacity</span>
          <span className="text-xs font-black">{carCapacity + bikeCapacity} Total Slots ({carCapacity} Car + {bikeCapacity} Bike)</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-black uppercase text-zinc-400 block tracking-wider">Net Free for App</span>
          <span className="text-base font-mono font-black text-amber-400">{netAvailableCars + netAvailableBikes} Slots Free</span>
        </div>
      </div>

      {/* 1. ONLINE APP BOOKING STATUS TOGGLE */}
      <div className="space-y-2">
        <span className="text-[10px] font-black uppercase text-zinc-400 block tracking-wider">
          Online Driver Booking Status
        </span>

        <button
          type="button"
          onClick={handleTogglePaused}
          className={`w-full p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer active:scale-98 ${
            isPaused
              ? 'bg-red-50 border-red-200 text-red-950'
              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
          }`}
        >
          <div className="flex items-center gap-3 text-left">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
              isPaused ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
            }`}>
              <Power className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h4 className="text-sm font-black">
                {isPaused ? 'Online Bookings PAUSED' : 'Online Bookings ACTIVE'}
              </h4>
              <p className="text-xs font-medium text-zinc-500">
                {isPaused ? 'Spot hidden from driver search results' : 'Accepting instant driver reservations'}
              </p>
            </div>
          </div>

          <span className={`px-3 py-1.5 rounded-xl text-xs font-black shadow-2xs ${
            isPaused ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
          }`}>
            {isPaused ? 'Resume' : 'Pause'}
          </span>
        </button>
      </div>

      {/* 2. OPERATING HOURS SCHEDULE CONTROL */}
      <div className="space-y-3 p-4 rounded-2xl bg-zinc-50 border border-zinc-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-zinc-900">Host Operating Hours</span>
          </div>
          <button
            type="button"
            onClick={() => {
              const next24 = !is24Hours;
              setIs24Hours(next24);
              const op = next24 ? '00:00' : '08:00';
              const cl = next24 ? '23:59' : '22:00';
              setOpeningTime(op);
              setClosingTime(cl);
              saveAvailabilityState(offlineCars, offlineBikes, isPaused, op, cl);
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              is24Hours ? 'bg-amber-400 text-zinc-950 border-amber-400' : 'bg-white text-zinc-600 border-zinc-200'
            }`}
          >
            {is24Hours ? '✓ 24/7 Open' : 'Custom Hours'}
          </button>
        </div>

        {!is24Hours && (
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-200/80">
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">Opening Time</label>
              <input
                type="time"
                value={openingTime}
                onChange={(e) => {
                  setOpeningTime(e.target.value);
                  saveAvailabilityState(offlineCars, offlineBikes, isPaused, e.target.value, closingTime);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-mono font-bold text-zinc-950 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">Closing Time</label>
              <input
                type="time"
                value={closingTime}
                onChange={(e) => {
                  setClosingTime(e.target.value);
                  saveAvailabilityState(offlineCars, offlineBikes, isPaused, openingTime, e.target.value);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-zinc-200 text-xs font-mono font-bold text-zinc-950 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. CAR BAYS WALK-IN OCCUPANCY STEPPER */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-zinc-700 flex items-center gap-1.5">
            <Car className="w-4 h-4 text-zinc-900" />
            <span>CAR BAYS (TOTAL: {carCapacity})</span>
          </span>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            {netAvailableCars} Available for App Drivers
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/90 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-zinc-900 block">Offline Walk-in Cars Parked</span>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-zinc-500 mt-1">
              <span>Active App Bookings: <strong className="text-zinc-950">{activeAppCars}</strong></span>
              <span>Walk-ins: <strong className="text-zinc-950">{offlineCars} / {carCapacity}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleUpdateOfflineCars(-1)}
              disabled={offlineCars <= 0 || isSaving}
              className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-zinc-950 font-bold flex items-center justify-center hover:bg-zinc-100 disabled:opacity-30 active:scale-95 transition-all shadow-2xs cursor-pointer"
            >
              <Minus className="w-4 h-4 stroke-[3]" />
            </button>
            <span className="w-8 text-center text-sm font-mono font-black text-zinc-950">
              {offlineCars}
            </span>
            <button
              type="button"
              onClick={() => handleUpdateOfflineCars(1)}
              disabled={offlineCars >= carCapacity || isSaving}
              className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-zinc-950 font-bold flex items-center justify-center hover:bg-zinc-100 disabled:opacity-30 active:scale-95 transition-all shadow-2xs cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. BIKE BAYS WALK-IN OCCUPANCY STEPPER */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-zinc-700 flex items-center gap-1.5">
            <Bike className="w-4 h-4 text-zinc-900" />
            <span>BIKE BAYS (TOTAL: {bikeCapacity})</span>
          </span>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            {netAvailableBikes} Available for App Drivers
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/90 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-zinc-900 block">Offline Walk-in Bikes Parked</span>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-zinc-500 mt-1">
              <span>Active App Bookings: <strong className="text-zinc-950">{activeAppBikes}</strong></span>
              <span>Walk-ins: <strong className="text-zinc-950">{offlineBikes} / {bikeCapacity}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleUpdateOfflineBikes(-1)}
              disabled={offlineBikes <= 0 || isSaving}
              className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-zinc-950 font-bold flex items-center justify-center hover:bg-zinc-100 disabled:opacity-30 active:scale-95 transition-all shadow-2xs cursor-pointer"
            >
              <Minus className="w-4 h-4 stroke-[3]" />
            </button>
            <span className="w-8 text-center text-sm font-mono font-black text-zinc-950">
              {offlineBikes}
            </span>
            <button
              type="button"
              onClick={() => handleUpdateOfflineBikes(1)}
              disabled={offlineBikes >= bikeCapacity || isSaving}
              className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-zinc-950 font-bold flex items-center justify-center hover:bg-zinc-100 disabled:opacity-30 active:scale-95 transition-all shadow-2xs cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>

      {/* FEEDBACK MSG */}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-fadeIn justify-center">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
    </div>
  );
};
