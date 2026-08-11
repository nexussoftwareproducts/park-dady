'use client';

import React, { useState } from 'react';
import { ParkingSpot } from '@/features/shared/types/parking';
import { Vehicle, UserBooking } from '@/features/user/types/user';
import { X, Clock, Car, Zap, CreditCard, Sparkles, Tag } from 'lucide-react';
import confetti from 'canvas-confetti';

interface BookingModalProps {
  spot: ParkingSpot;
  vehicles: Vehicle[];
  onClose: () => void;
  onSuccess: (booking: UserBooking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ spot, vehicles, onClose, onSuccess }) => {
  const [durationHours, setDurationHours] = useState(2);
  const [selectedVehicleId, setSelectedVehicleId] = useState(vehicles[0]?.id || 'v-default');
  const [addOnCarWash, setAddOnCarWash] = useState(false);
  const [addOnEvCharge, setAddOnEvCharge] = useState(spot.amenities.includes('ev_charging'));
  const [isProcessing, setIsProcessing] = useState(false);

  const basePrice = spot.hourlyRate * durationHours;
  const evFee = addOnEvCharge ? 6.00 : 0.00;
  const washFee = addOnCarWash ? 12.00 : 0.00;
  const subtotal = basePrice + evFee + washFee;
  const serviceFee = 1.50;
  const totalPrice = subtotal + serviceFee;

  const handleConfirmBooking = () => {
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);

      const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId) || {
        id: 'v-default',
        name: 'Default Vehicle',
        licensePlate: '7XYZ-942',
        type: 'sedan' as const,
        isDefault: true,
      };

      const newBooking: UserBooking = {
        id: `bk-${Math.floor(1000 + Math.random() * 9000)}`,
        ticketCode: `PD-${Math.floor(1000 + Math.random() * 9000)}-X${Math.floor(1 + Math.random() * 9)}`,
        spot,
        vehicle: selectedVehicle,
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + durationHours * 3600 * 1000).toISOString(),
        totalAmount: totalPrice,
        status: 'active',
        bayAssignment: spot.spotLevelInfo || 'Level P1 — Slot B-12',
        addOns: {
          carWash: addOnCarWash,
          evFastCharge: addOnEvCharge,
        },
      };

      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      onSuccess(newBooking);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="bg-white border border-zinc-200 rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 text-zinc-950 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest bg-zinc-100 px-2 py-0.5 rounded">
            Reserve Spot
          </span>
          <h2 className="text-xl font-black text-zinc-950 mt-2">{spot.title}</h2>
          <p className="text-xs text-zinc-500 mt-0.5">{spot.location.address}</p>
        </div>

        <div className="space-y-5">
          {/* Duration Selector */}
          <div className="bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
            <label className="text-xs font-bold text-zinc-900 flex items-center justify-between mb-3">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-zinc-950" /> Parking Duration
              </span>
              <span className="text-zinc-950 font-black">{durationHours} Hours</span>
            </label>

            <div className="flex items-center gap-2">
              {[1, 2, 4, 8, 24].map((hrs) => (
                <button
                  key={hrs}
                  onClick={() => setDurationHours(hrs)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                    durationHours === hrs
                      ? 'bg-zinc-950 text-white shadow-sm'
                      : 'bg-white border border-zinc-200 text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  {hrs === 24 ? 'Full Day' : `${hrs}h`}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing Summary */}
          <div className="pt-2 space-y-2 text-xs text-zinc-600 border-t border-zinc-100">
            <div className="flex justify-between">
              <span>Hourly Rate (${spot.hourlyRate}/h × {durationHours}h)</span>
              <span className="font-bold text-zinc-950">${basePrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Gate Fee</span>
              <span className="font-bold text-zinc-950">${serviceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-black text-zinc-950 border-t border-zinc-200">
              <span>Total Payable</span>
              <span>${totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button
          onClick={handleConfirmBooking}
          disabled={isProcessing}
          className="w-full mt-6 py-3.5 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
        >
          {isProcessing ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <CreditCard className="w-4 h-4" />
              <span>Confirm & Generate Gate Ticket</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
