'use client';

import React from 'react';
import { CalendarCheck, Clock, MapPin, CheckCircle2, User, Phone } from 'lucide-react';

export default function HostBookingsPage() {
  const dummyBookings = [
    {
      id: 'BK-9821',
      driverName: 'Rahul Sharma',
      phone: '+919876543210',
      spaceName: 'Sangamesh Parking Space',
      timeSlot: 'Today, 2:00 PM - 6:00 PM',
      duration: '4 Hours',
      amount: '₹160',
      status: 'active',
    },
    {
      id: 'BK-9819',
      driverName: 'Priya Verma',
      phone: '+919812345678',
      spaceName: 'Sangamesh Parking Space',
      timeSlot: 'Yesterday, 10:00 AM - 1:00 PM',
      duration: '3 Hours',
      amount: '₹120',
      status: 'completed',
    },
  ];

  return (
    <div className="p-4 space-y-5 font-[Inter,system-ui,sans-serif] animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Reservations & Bookings</h1>
          <p className="text-xs text-gray-400">Incoming driver reservations for your spaces.</p>
        </div>
        <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
          {dummyBookings.length} Bookings
        </span>
      </div>

      <div className="space-y-3">
        {dummyBookings.map((b) => (
          <div key={b.id} className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-gray-50 pb-2.5">
              <span className="text-[10px] font-mono font-medium text-gray-400">{b.id}</span>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                b.status === 'active' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {b.status === 'active' ? (
                  <><Clock className="w-3 h-3 text-amber-600 animate-pulse" /> Active Now</>
                ) : (
                  <><CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed</>
                )}
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between font-semibold text-gray-900">
                <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-gray-400" /> {b.driverName}</span>
                <span className="text-yellow-600 font-bold text-sm">{b.amount}</span>
              </div>
              <p className="text-gray-500 flex items-center gap-1 text-[11px]">
                <MapPin className="w-3 h-3 text-gray-400 shrink-0" /> {b.spaceName}
              </p>
              <p className="text-gray-400 flex items-center gap-1 text-[11px]">
                <CalendarCheck className="w-3 h-3 text-gray-400 shrink-0" /> {b.timeSlot} ({b.duration})
              </p>
            </div>

            <div className="pt-2 border-t border-gray-50 flex items-center justify-between text-xs">
              <a href={`tel:${b.phone}`} className="text-xs font-semibold text-gray-700 hover:text-gray-900 flex items-center gap-1 bg-gray-50 px-3 py-1.5 rounded-xl border border-gray-100">
                <Phone className="w-3 h-3 text-emerald-600" /> Call Driver
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
