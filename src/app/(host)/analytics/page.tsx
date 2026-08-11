'use client';

import React from 'react';
import { BarChart3, TrendingUp, DollarSign, Clock } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm">
        <h1 className="text-2xl font-black text-zinc-950">Analytics & Financial Insights</h1>
        <p className="text-xs text-zinc-500">Track occupancy trends & revenue projections.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Weekly Revenue', val: '$0.00' },
          { label: 'Avg Stay Duration', val: '0 hrs' },
          { label: 'Repeat Drivers', val: '0%' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-3xl border border-zinc-200 shadow-sm">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 block">{stat.label}</span>
            <span className="text-2xl font-black text-zinc-950 mt-1 block">{stat.val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
