'use client';

import React, { useState, useEffect } from 'react';
import { X, Car, Bike, MapPin, DollarSign, Clock, Camera, Check, Save, Upload, Trash2, Lock } from 'lucide-react';
import { updateParkingSpaceInSupabase } from '@/lib/supabaseHostService';

interface EditSpaceModalProps {
  isOpen: boolean;
  space: any;
  onClose: () => void;
  onSaveSuccess: (updatedSpace: any) => void;
}

export const EditSpaceModal: React.FC<EditSpaceModalProps> = ({
  isOpen,
  space,
  onClose,
  onSaveSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [parkingType, setParkingType] = useState('garage');
  const [address, setAddress] = useState('');
  const [hourlyPrice, setHourlyPrice] = useState(40);
  const [dailyPrice, setDailyPrice] = useState(250);
  const [monthlyPrice, setMonthlyPrice] = useState(3500);
  const [carCapacity, setCarCapacity] = useState(2);
  const [bikeCapacity, setBikeCapacity] = useState(5);
  const [openingTime, setOpeningTime] = useState('00:00');
  const [closingTime, setClosingTime] = useState('23:59');
  const [isPublished, setIsPublished] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (space) {
      setTitle(space.title || space.name || '');
      setParkingType(space.parking_type || space.parkingType || 'garage');
      setAddress(space.address || '');
      setHourlyPrice(space.car_hourly_price || space.pricing?.hourly || 40);
      setDailyPrice(space.car_daily_price || space.pricing?.daily || 250);
      setMonthlyPrice(0);
      setCarCapacity(space.car_capacity || 0);
      setBikeCapacity(space.bike_capacity || 0);
      setOpeningTime(space.opening_time || space.schedule?.openingTime || '00:00');
      setClosingTime(space.closing_time || space.schedule?.closingTime || '23:59');
      setIsPublished(space.is_published !== false);

      const existingImgs = space.parking_images
        ? space.parking_images.map((img: any) => img.image_url)
        : (space.photos || []);
      setPhotos(existingImgs.length > 0 ? existingImgs : ['https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=600&q=80']);
    }
  }, [space, isOpen]);

  if (!isOpen || !space) return null;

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !address.trim()) return;

    setIsSaving(true);

    const payload = {
      title: title.trim(),
      parkingType,
      address: address.trim(),
      carHourlyPrice: Number(hourlyPrice),
      carDailyPrice: Number(dailyPrice),
      bikeHourlyPrice: Number(hourlyPrice),
      bikeDailyPrice: Number(dailyPrice),
      carCapacity: Number(carCapacity),
      bikeCapacity: Number(bikeCapacity),
      workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      openingTime,
      closingTime,
      isPublished,
      photos,
    };

    try {
      // 1. Sync directly to Supabase DB
      await updateParkingSpaceInSupabase(space.id, payload);

      // 2. Sync to localStorage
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

      const updatedSpace = {
        ...space,
        ...payload,
        total_spaces: payload.carCapacity + payload.bikeCapacity,
        parking_images: payload.photos.map((url) => ({ image_url: url })),
      };

      setSuccessMsg('Parking space updated successfully!');
      setTimeout(() => {
        setIsSaving(false);
        setSuccessMsg('');
        onSaveSuccess(updatedSpace);
        onClose();
      }, 600);
    } catch (err) {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn font-[Inter,system-ui,sans-serif]">
      <div className="bg-white rounded-3xl p-5 max-w-md w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl border border-gray-100 animate-scaleUp relative">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-yellow-400 text-gray-950 flex items-center justify-center font-bold">
              <Car className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-gray-900">Edit Parking Space</h3>
              <p className="text-[10px] text-gray-400">Update pricing, capacity & details</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Space Title */}
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Space Name / Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Vijaya Nagar Spot"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 focus:bg-white transition-all"
            />
          </div>

          {/* Parking Type */}
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Parking Type</label>
            <div className="grid grid-cols-4 gap-1.5 pt-1">
              {['garage', 'open', 'covered', 'basement'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setParkingType(type)}
                  className={`py-2 px-2 rounded-xl text-[10px] font-bold capitalize transition-all border ${
                    parkingType === type
                      ? 'bg-yellow-400 text-gray-950 border-yellow-400 shadow-2xs'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Read-Only Address */}
          <div className="space-y-1 text-left opacity-75">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gray-400" /> Registered Location
              </label>
              <span className="text-[9px] font-bold text-gray-400 flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-full">
                <Lock className="w-2.5 h-2.5" /> Cannot be changed
              </span>
            </div>
            <input
              type="text"
              disabled
              value={address}
              className="w-full px-4 py-3 rounded-2xl bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-500 cursor-not-allowed select-none"
            />
          </div>

          {/* Capacity Breakdown: Car vs Bike Spots */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2 text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">Vehicle Capacity Breakdown</span>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1">
                  <Car className="w-3.5 h-3.5 text-blue-600" /> Car Spots
                </label>
                <input
                  type="number"
                  min="0"
                  value={carCapacity}
                  onChange={(e) => setCarCapacity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-600 flex items-center gap-1">
                  <Bike className="w-3.5 h-3.5 text-emerald-600" /> Bike Spots
                </label>
                <input
                  type="number"
                  min="0"
                  value={bikeCapacity}
                  onChange={(e) => setBikeCapacity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
            </div>
          </div>

          {/* Rates */}
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Pricing & Rates (₹)</label>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400">Hourly</span>
                <input
                  type="number"
                  min="0"
                  value={hourlyPrice}
                  onChange={(e) => setHourlyPrice(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400">Daily</span>
                <input
                  type="number"
                  min="0"
                  value={dailyPrice}
                  onChange={(e) => setDailyPrice(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-gray-400">Monthly</span>
                <input
                  type="number"
                  min="0"
                  value={monthlyPrice}
                  onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-900 text-center"
                />
              </div>
            </div>
          </div>

          {/* Operating Schedule */}
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gray-500" /> Operating Hours
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="time"
                value={openingTime}
                onChange={(e) => setOpeningTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-900 text-center"
              />
              <input
                type="time"
                value={closingTime}
                onChange={(e) => setClosingTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-900 text-center"
              />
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
                <div key={idx} className="relative h-20 rounded-xl overflow-hidden bg-gray-100 group border border-gray-200">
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

          {/* Submit Actions */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="py-3.5 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="py-3.5 px-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-gray-950 text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
