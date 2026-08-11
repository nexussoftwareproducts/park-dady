'use client';

import React, { useState, useEffect } from 'react';
import { Vehicle, VehicleType } from '@/features/user/types/user';
import { Car, Plus, Trash2, CheckCircle2, Loader2, Zap, Bike, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const VEHICLE_TYPES: { type: VehicleType; label: string; icon: React.ReactNode }[] = [
  { type: 'sedan', label: 'Sedan', icon: <Car className="w-3.5 h-3.5" /> },
  { type: 'suv', label: 'SUV', icon: <Car className="w-3.5 h-3.5 text-amber-600" /> },
  { type: 'hatchback', label: 'Hatchback', icon: <Car className="w-3.5 h-3.5 text-zinc-600" /> },
  { type: 'ev', label: 'EV Electric', icon: <Zap className="w-3.5 h-3.5 text-emerald-600" /> },
  { type: 'bike', label: 'Motorbike', icon: <Bike className="w-3.5 h-3.5 text-indigo-600" /> },
];

export default function GaragePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [name, setName] = useState('');
  const [licensePlate, setLicensePlate] = useState('');
  const [selectedType, setSelectedType] = useState<VehicleType>('sedan');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch saved vehicles from Supabase public.vehicles
  useEffect(() => {
    async function loadVehicles() {
      setIsLoading(true);
      try {
        if (supabase) {
          const { data, error } = await supabase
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

            setVehicles(mapped);
            setIsLoading(false);
            return;
          }
        }

        // Fallback to localStorage if offline
        const saved = localStorage.getItem('parkdady_user_garage');
        if (saved) {
          setVehicles(JSON.parse(saved));
        }
      } catch (err) {
        console.error('Error fetching garage vehicles:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadVehicles();
  }, []);

  // Save vehicles state to localStorage as backup
  const syncLocalBackup = (newList: Vehicle[]) => {
    try {
      localStorage.setItem('parkdady_user_garage', JSON.stringify(newList));
    } catch (e) {
      console.warn('Local backup note:', e);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !licensePlate.trim()) return;

    setIsSubmitting(true);
    const isFirst = vehicles.length === 0;
    const cleanPlate = licensePlate.trim().toUpperCase();
    const cleanName = name.trim();

    try {
      if (supabase) {
        // Query user_profiles table for valid Foreign Key user_id
        let userId: string | null = null;
        const { data: userProf } = await supabase.from('user_profiles').select('id').limit(1).maybeSingle();
        if (userProf?.id) {
          userId = userProf.id;
        }

        const vehiclePayload: any = {
          name: cleanName,
          license_plate: cleanPlate,
          vehicle_type: selectedType,
          is_default: isFirst,
        };
        if (userId) {
          vehiclePayload.user_id = userId;
        }

        const { data, error } = await supabase
          .from('vehicles')
          .insert([vehiclePayload])
          .select('*')
          .single();

        if (error) {
          console.error('Supabase vehicles insert error:', error.message);
        }

        if (data) {
          const newVeh: Vehicle = {
            id: data.id,
            name: data.name,
            licensePlate: data.license_plate,
            type: (data.vehicle_type || 'sedan') as VehicleType,
            isDefault: Boolean(data.is_default),
          };
          const updated = [newVeh, ...vehicles];
          setVehicles(updated);
          syncLocalBackup(updated);
          setName('');
          setLicensePlate('');
          setIsSubmitting(false);
          return;
        }
      }

      // Offline fallback addition
      const newVeh: Vehicle = {
        id: `v-${Date.now()}`,
        name: cleanName,
        licensePlate: cleanPlate,
        type: selectedType,
        isDefault: isFirst,
      };

      const updated = [newVeh, ...vehicles];
      setVehicles(updated);
      syncLocalBackup(updated);
      setName('');
      setLicensePlate('');
    } catch (err) {
      console.error('Error adding vehicle:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    try {
      if (supabase) {
        await supabase.from('vehicles').delete().eq('id', id);
      }
      const updated = vehicles.filter((v) => v.id !== id);
      setVehicles(updated);
      syncLocalBackup(updated);
    } catch (err) {
      console.error('Error deleting vehicle:', err);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      if (supabase) {
        // Reset all to false first
        await supabase.from('vehicles').update({ is_default: false }).neq('id', '00000000-0000-0000-0000-000000000000');
        // Set target to true
        await supabase.from('vehicles').update({ is_default: true }).eq('id', id);
      }

      const updated = vehicles.map((v) => ({
        ...v,
        isDefault: v.id === id,
      }));
      setVehicles(updated);
      syncLocalBackup(updated);
    } catch (err) {
      console.error('Error setting default vehicle:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-500 mb-2 stroke-[2.5]" />
        <p className="text-xs font-bold text-zinc-700">Loading Vehicle Garage...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fadeIn font-[var(--font-noto-sans),Inter,sans-serif] max-w-xl mx-auto pt-1">
      {/* Clean Minimal Add Vehicle Container */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-zinc-950">Add Vehicle Tag</span>
          <span className="text-[10px] font-bold text-zinc-500 bg-zinc-100 px-2.5 py-0.5 rounded-full">
            {vehicles.length} Saved
          </span>
        </div>

        <form onSubmit={handleAddVehicle} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
                Vehicle Name / Model
              </label>
              <input
                type="text"
                placeholder="e.g. Honda City / Swift"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs font-semibold rounded-xl px-3 py-2.5 focus:outline-none focus:border-zinc-950 transition-colors"
                required
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-500 block mb-1">
                License Tag Number
              </label>
              <input
                type="text"
                placeholder="e.g. KA-01-MJ-4321"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs font-mono font-bold rounded-xl px-3 py-2.5 focus:outline-none focus:border-zinc-950 transition-colors"
                required
              />
            </div>
          </div>

          {/* Vehicle Type Selection Pills */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-500 block mb-1.5">
              Vehicle Type
            </label>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {VEHICLE_TYPES.map((vt) => (
                <button
                  key={vt.type}
                  type="button"
                  onClick={() => setSelectedType(vt.type)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedType === vt.type
                      ? 'bg-zinc-950 text-white shadow-xs'
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                >
                  {vt.icon}
                  <span>{vt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !name.trim() || !licensePlate.trim()}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-500 disabled:opacity-40 text-zinc-950 font-black text-xs shadow-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-zinc-950" />
                <span>Saving Tag...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-zinc-950" />
                <span>Save Vehicle to Garage</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Saved Vehicles List */}
      {vehicles.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-8 text-center space-y-2 shadow-xs">
          <Car className="w-8 h-8 text-zinc-300 mx-auto" />
          <h3 className="text-xs font-black text-zinc-950">No Vehicles Registered</h3>
          <p className="text-[11px] text-zinc-500 max-w-xs mx-auto">
            Save your vehicle license tags here for instant auto-fill during spot booking.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          <span className="text-[11px] font-semibold text-zinc-500 block px-1">
            Registered Vehicles ({vehicles.length})
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {vehicles.map((v) => (
              <div
                key={v.id}
                className={`bg-white border rounded-2xl p-3.5 shadow-xs flex items-center justify-between transition-all ${
                  v.isDefault ? 'border-amber-400 ring-1 ring-amber-400/40' : 'border-zinc-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-zinc-100 border border-zinc-200 text-zinc-950 flex items-center justify-center shrink-0">
                    <Car className="w-4 h-4 text-zinc-800" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-xs font-black text-zinc-950">{v.name}</h3>
                      {v.isDefault && (
                        <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200 flex items-center gap-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" /> Default
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-mono font-bold text-zinc-600 block">{v.licensePlate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {!v.isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSetDefault(v.id)}
                      className="px-2 py-1 rounded-lg text-[10px] font-bold text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 transition-colors"
                      title="Set as Default Vehicle"
                    >
                      Make Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteVehicle(v.id)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete Vehicle Tag"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
