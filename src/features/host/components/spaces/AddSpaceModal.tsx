'use client';

import React, { useState, useRef } from 'react';
import { X, Camera, Plus, CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';
import { addNewParkingSpaceToSupabase } from '@/lib/supabaseHostService';

interface AddSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSpaceAdded: () => void;
}

export const AddSpaceModal: React.FC<AddSpaceModalProps> = ({
  isOpen,
  onClose,
  onSpaceAdded,
}) => {
  const [title, setTitle] = useState('');
  const [parkingType, setParkingType] = useState('garage');
  const [address, setAddress] = useState('');
  const [hourlyRate, setHourlyRate] = useState('40');
  const [dailyRate, setDailyRate] = useState('250');
  const [totalSlots, setTotalSlots] = useState('2');
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPhotos((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !address) {
      setErrorMessage('Please fill in Space Title and Address');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    const hr = parseInt(hourlyRate) || 40;
    const dr = parseInt(dailyRate) || 250;
    const slots = parseInt(totalSlots) || 2;

    const res = await addNewParkingSpaceToSupabase({
      title,
      parkingType,
      address,
      carHourlyPrice: hr,
      carDailyPrice: dr,
      bikeHourlyPrice: 15,
      bikeDailyPrice: 90,
      carCapacity: slots,
      bikeCapacity: 0,
      photos,
    });

    setSubmitting(false);

    if (res.success) {
      onSpaceAdded();
      onClose();
    } else {
      setErrorMessage(res.error || 'Failed to submit parking space');
    }
  };

  return (
    <div className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 font-[Inter,system-ui,sans-serif] animate-fadeIn">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
          <div>
            <h2 className="text-base font-bold text-gray-900">Add New Parking Space</h2>
            <p className="text-xs text-gray-400">Fill in details for verification & listing.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {errorMessage && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 p-3 rounded-xl border border-red-100">
              ⚠️ {errorMessage}
            </p>
          )}

          {/* Space Title */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700">Space Title *</label>
            <input
              type="text"
              placeholder="e.g. Vijaya Nagar Covered Spot 2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-yellow-400"
              required
            />
          </div>

          {/* Parking Type */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700">Parking Type</label>
            <select
              value={parkingType}
              onChange={(e) => setParkingType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-yellow-400"
            >
              <option value="garage">Garage / Private Gate</option>
              <option value="driveway">Driveway / Open Ground</option>
              <option value="covered">Apartment Covered Slot</option>
              <option value="commercial">Commercial Plot</option>
            </select>
          </div>

          {/* Full Address */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-700">Full Address *</label>
            <textarea
              placeholder="Street address, landmark, pin code"
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-yellow-400 resize-none"
              required
            />
          </div>

          {/* Pricing & Slots Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-700">Hourly Rate (₹)</label>
              <input
                type="number"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-700">Daily Rate (₹)</label>
              <input
                type="number"
                value={dailyRate}
                onChange={(e) => setDailyRate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-gray-700">Total Slots</label>
              <input
                type="number"
                value={totalSlots}
                onChange={(e) => setTotalSlots(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>
          </div>

          {/* Photos Upload Section */}
          <div className="space-y-2 pt-1">
            <label className="text-xs font-bold text-gray-700 flex items-center justify-between">
              <span>Parking Spot Photos</span>
              <span className="text-[10px] text-gray-400">Up to 4 photos</span>
            </label>

            <input
              type="file"
              accept="image/*"
              multiple
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              className="hidden"
            />

            <div className="grid grid-cols-4 gap-2">
              {photos.map((p, idx) => (
                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200">
                  <img src={p} alt="" className="w-full h-full object-cover" />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 bg-yellow-400 text-gray-900 text-[8px] font-bold px-1 rounded">
                      Cover
                    </span>
                  )}
                </div>
              ))}

              {photos.length < 4 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-yellow-400 text-gray-400 hover:text-gray-600 flex flex-col items-center justify-center gap-1 transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  <span className="text-[9px] font-bold">Upload</span>
                </button>
              )}
            </div>
          </div>

          {/* Submit CTA Button */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99]"
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Submitting for Verification...</>
              ) : (
                <><ShieldCheck className="w-4 h-4" /> Submit Space for Verification</>
              )}
            </button>
            <p className="text-[10px] text-center text-gray-400 mt-2">
              New spaces undergo 2–4 hr verification before accepting live bookings.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
