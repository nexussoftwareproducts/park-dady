'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Car, 
  Bike, 
  MapPin, 
  Clock, 
  Camera, 
  Check, 
  Plus, 
  Upload, 
  Trash2, 
  Sparkles 
} from 'lucide-react';
import { addNewParkingSpaceToSupabase } from '@/lib/supabaseHostService';
import { MapLocationPickerModal } from '@/components/common/MapLocationPickerModal';

// Helpers for 12-hr <-> 24-hr time conversions
function format12To24(hour: string, minute: string, period: string) {
  let h = parseInt(hour || '12', 10);
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  const hStr = h < 10 ? `0${h}` : `${h}`;
  return `${hStr}:${minute}:00`;
}

export default function AddSpacePage() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [parkingType, setParkingType] = useState('garage');
  const [address, setAddress] = useState('Vijaya Nagar, Bengaluru');
  const [landmark, setLandmark] = useState('');

  // Separate Car Rates
  const [carHourlyPrice, setCarHourlyPrice] = useState(40);
  const [carDailyPrice, setCarDailyPrice] = useState(250);

  // Separate Bike Rates
  const [bikeHourlyPrice, setBikeHourlyPrice] = useState(15);
  const [bikeDailyPrice, setBikeDailyPrice] = useState(90);

  const [carCapacity, setCarCapacity] = useState(2);
  const [bikeCapacity, setBikeCapacity] = useState(5);

  // 12-Hour AM/PM Time Picker States
  const [is24Hours, setIs24Hours] = useState(true);
  const [openHour, setOpenHour] = useState('06');
  const [openMinute, setOpenMinute] = useState('00');
  const [openPeriod, setOpenPeriod] = useState<'AM' | 'PM'>('AM');

  const [closeHour, setCloseHour] = useState('11');
  const [closeMinute, setCloseMinute] = useState('00');
  const [closePeriod, setClosePeriod] = useState<'AM' | 'PM'>('PM');

  const [amenities, setAmenities] = useState<string[]>([
    'CCTV Surveillance',
    '24/7 Access',
    'Security Guard',
  ]);
  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600&q=80',
  ]);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [showMapModal, setShowMapModal] = useState(false);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);

    const openingTime24 = is24Hours ? '00:00:00' : format12To24(openHour, openMinute, openPeriod);
    const closingTime24 = is24Hours ? '23:59:59' : format12To24(closeHour, closeMinute, closePeriod);

    const payload = {
      title: title.trim(),
      parkingType,
      address: address.trim(),
      landmark: landmark.trim() || undefined,
      carHourlyPrice: Number(carHourlyPrice),
      carDailyPrice: Number(carDailyPrice),
      bikeHourlyPrice: Number(bikeHourlyPrice),
      bikeDailyPrice: Number(bikeDailyPrice),
      carCapacity: Number(carCapacity),
      bikeCapacity: Number(bikeCapacity),
      workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      openingTime: openingTime24,
      closingTime: closingTime24,
      amenities,
      photos,
    };

    try {
      // 1. Sync to Supabase DB
      const result = await addNewParkingSpaceToSupabase(payload);

      // 2. Also sync to localStorage fallback
      const saved = localStorage.getItem('parkdady_current_host_app');
      if (saved) {
        const app = JSON.parse(saved);
        if (app.firstParking) {
          app.firstParking.name = payload.title;
          app.firstParking.parkingType = payload.parkingType;
          app.firstParking.address = payload.address;
          app.firstParking.pricing = {
            hourly: payload.carHourlyPrice,
            daily: payload.carDailyPrice,
          };
          app.firstParking.totalSpaces = payload.carCapacity + payload.bikeCapacity;
          localStorage.setItem('parkdady_current_host_app', JSON.stringify(app));
        }
      }

      setSuccessMsg('Parking space added successfully!');
      setTimeout(() => {
        setIsSaving(false);
        router.push(result.spaceId ? `/host/spaces/${result.spaceId}` : '/host/spaces');
      }, 600);
    } catch (err) {
      setIsSaving(false);
    }
  };

  const hoursList = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const minutesList = ['00', '15', '30', '45'];

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50/50 p-4 md:p-6 space-y-5 font-[Inter,system-ui,sans-serif] animate-fadeIn pb-32 relative">
      {/* 1. TOP HEADER */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <Link
          href="/host/spaces"
          className="w-9 h-9 rounded-full bg-white border border-gray-100 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-50 active:scale-95 transition-all"
          title="Back to My Spaces"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </Link>

        <h1 className="text-base font-extrabold text-gray-900 tracking-tight">Add New Parking Space</h1>

        <div className="w-9" />
      </div>

      {/* 2. FLAT UNNESTED FORM */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Space Title */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Space Name / Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Vijaya Nagar Private Spot"
            className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 transition-all shadow-2xs"
          />
        </div>

        {/* Parking Type */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Parking Type</label>
          <div className="grid grid-cols-4 gap-1.5 pt-0.5">
            {['garage', 'open', 'covered', 'basement'].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setParkingType(type)}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold capitalize transition-all border ${
                  parkingType === type
                    ? 'bg-yellow-400 text-gray-950 border-yellow-400 shadow-2xs'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Address & Map Location Picker */}
        <div className="space-y-1 text-left">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-500" /> Full Address
            </label>
            <button
              type="button"
              onClick={() => setShowMapModal(true)}
              className="text-[10px] font-extrabold text-amber-700 hover:text-amber-800 flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 transition-all active:scale-95 shadow-2xs"
            >
              <MapPin className="w-3 h-3 text-amber-600" />
              <span>Pick on Map</span>
            </button>
          </div>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. 377, 5th B Cross Rd, Vijaya Nagar"
            className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 transition-all shadow-2xs"
          />
        </div>

        {/* Landmark */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-gray-400" /> Nearby Landmark
          </label>
          <input
            type="text"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
            placeholder="e.g. Near SBI Bank, Opposite Metro Station"
            className="w-full px-4 py-3 rounded-2xl bg-white border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 transition-all shadow-2xs"
          />
        </div>

        {/* Vehicle Capacity Breakdown */}
        <div className="space-y-1 text-left">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Vehicle Capacity</label>
          <div className="grid grid-cols-2 gap-3 pt-0.5">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-gray-500 flex items-center gap-1">
                <Car className="w-3.5 h-3.5 text-gray-700" /> Car Spots
              </span>
              <input
                type="number"
                min="0"
                value={carCapacity}
                onChange={(e) => setCarCapacity(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-2xl bg-white border border-gray-200 text-xs font-bold text-gray-900 text-center shadow-2xs"
              />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-gray-500 flex items-center gap-1">
                <Bike className="w-3.5 h-3.5 text-gray-700" /> Bike Spots
              </span>
              <input
                type="number"
                min="0"
                value={bikeCapacity}
                onChange={(e) => setBikeCapacity(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-2xl bg-white border border-gray-200 text-xs font-bold text-gray-900 text-center shadow-2xs"
              />
            </div>
          </div>
        </div>

        {/* Separate Pricing & Rates: Car vs Bike */}
        <div className="space-y-3 text-left pt-1">
          {/* Car Pricing Box */}
          <div className="p-3.5 rounded-2xl bg-white border border-gray-200 shadow-2xs space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
              <Car className="w-4 h-4 text-gray-700" /> Car Pricing (₹)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-medium">Hourly Rate</span>
                <input
                  type="number"
                  min="0"
                  value={carHourlyPrice}
                  onChange={(e) => setCarHourlyPrice(Number(e.target.value))}
                  placeholder="₹40"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-medium">Daily Rate</span>
                <input
                  type="number"
                  min="0"
                  value={carDailyPrice}
                  onChange={(e) => setCarDailyPrice(Number(e.target.value))}
                  placeholder="₹250"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
            </div>
          </div>

          {/* Bike Pricing Box */}
          <div className="p-3.5 rounded-2xl bg-white border border-gray-200 shadow-2xs space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
              <Bike className="w-4 h-4 text-gray-700" /> Bike Pricing (₹)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-medium">Hourly Rate</span>
                <input
                  type="number"
                  min="0"
                  value={bikeHourlyPrice}
                  onChange={(e) => setBikeHourlyPrice(Number(e.target.value))}
                  placeholder="₹15"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-500 font-medium">Daily Rate</span>
                <input
                  type="number"
                  min="0"
                  value={bikeDailyPrice}
                  onChange={(e) => setBikeDailyPrice(Number(e.target.value))}
                  placeholder="₹90"
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 12-HOUR AM/PM OPERATING HOURS PICKER UX */}
        <div className="space-y-2 text-left pt-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gray-500" /> Operating Schedule
            </label>

            {/* Quick Preset Buttons */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIs24Hours(true)}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all border ${
                  is24Hours
                    ? 'bg-yellow-400 text-gray-950 border-yellow-400'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                24/7 Open
              </button>
              <button
                type="button"
                onClick={() => setIs24Hours(false)}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all border ${
                  !is24Hours
                    ? 'bg-yellow-400 text-gray-950 border-yellow-400'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                Custom Hours
              </button>
            </div>
          </div>

          {!is24Hours ? (
            <div className="p-3.5 rounded-2xl bg-white border border-gray-200 space-y-3 shadow-2xs">
              {/* Opening Time 12-Hr Selector */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-500">Opening Time</span>
                <div className="flex items-center gap-1.5">
                  <select
                    value={openHour}
                    onChange={(e) => setOpenHour(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none"
                  >
                    {hoursList.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                  <span className="font-bold text-gray-400">:</span>
                  <select
                    value={openMinute}
                    onChange={(e) => setOpenMinute(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none"
                  >
                    {minutesList.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <div className="flex items-center rounded-xl bg-gray-100 p-0.5 border border-gray-200">
                    <button
                      type="button"
                      onClick={() => setOpenPeriod('AM')}
                      className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                        openPeriod === 'AM' ? 'bg-white text-gray-950 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      AM
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenPeriod('PM')}
                      className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                        openPeriod === 'PM' ? 'bg-white text-gray-950 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      PM
                    </button>
                  </div>
                </div>
              </div>

              {/* Closing Time 12-Hr Selector */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-500">Closing Time</span>
                <div className="flex items-center gap-1.5">
                  <select
                    value={closeHour}
                    onChange={(e) => setCloseHour(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none"
                  >
                    {hoursList.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                  <span className="font-bold text-gray-400">:</span>
                  <select
                    value={closeMinute}
                    onChange={(e) => setCloseMinute(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none"
                  >
                    {minutesList.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <div className="flex items-center rounded-xl bg-gray-100 p-0.5 border border-gray-200">
                    <button
                      type="button"
                      onClick={() => setClosePeriod('AM')}
                      className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                        closePeriod === 'AM' ? 'bg-white text-gray-950 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      AM
                    </button>
                    <button
                      type="button"
                      onClick={() => setClosePeriod('PM')}
                      className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg transition-all ${
                        closePeriod === 'PM' ? 'bg-white text-gray-950 shadow-xs' : 'text-gray-500'
                      }`}
                    >
                      PM
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 flex items-center justify-between shadow-2xs">
              <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <Sparkles className="w-4 h-4 text-amber-500" /> Open 24 Hours Daily
              </span>
              <span className="text-[10px] text-gray-400">00:00 AM – 11:59 PM</span>
            </div>
          )}
        </div>

        {/* Space Amenities */}
        <div className="space-y-2 text-left pt-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Space Amenities
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              'CCTV Surveillance',
              '24/7 Access',
              'Security Guard',
              'EV Charging',
              'Covered Parking',
              'Gated Complex',
              'Well Lit',
              'Wheelchair Accessible'
            ].map((item) => {
              const isSelected = amenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAmenity(item)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                    isSelected
                      ? 'bg-yellow-400 text-gray-950 border-yellow-400 shadow-2xs font-bold'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {item} {isSelected ? '✓' : '+'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo Gallery & Upload */}
        <div className="space-y-2 text-left pt-1">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-gray-500" /> Parking Spot Photos
            </label>
            <label className="cursor-pointer text-[10px] font-extrabold text-amber-600 hover:text-amber-700 flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              <Upload className="w-3 h-3" /> Add Photos
              <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {photos.map((p, idx) => (
              <div key={idx} className="relative h-20 rounded-2xl overflow-hidden bg-gray-100 group border border-gray-200 shadow-2xs">
                <img src={p} alt={`Photo ${idx + 1}`} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center opacity-90 hover:opacity-100 shadow-sm"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 animate-fadeIn">
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* 3. FIXED BOTTOM ACTION BAR */}
        <div className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-100 p-4 max-w-md mx-auto shadow-[0_-6px_25px_rgba(0,0,0,0.06)]">
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/host/spaces"
              className="py-3.5 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 active:scale-95 text-gray-700 text-xs font-bold transition-all text-center flex items-center justify-center"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={isSaving}
              className="py-3.5 px-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 active:scale-95 text-gray-950 text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{isSaving ? 'Creating Space...' : 'Add Space'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Interactive Map Location Picker Modal */}
      <MapLocationPickerModal
        isOpen={showMapModal}
        onClose={() => setShowMapModal(false)}
        initialAddress={address}
        onSelectLocation={(loc) => {
          setAddress(loc.address);
          if (loc.landmark) setLandmark(loc.landmark);
        }}
      />
    </div>
  );
}
