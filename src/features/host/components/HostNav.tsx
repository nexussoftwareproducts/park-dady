'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, MapPin, PlusCircle, ScanLine, BarChart3 } from 'lucide-react';

export const HostNav = () => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'My Spots', href: '/my-spots', icon: MapPin },
    { label: 'Add Spot', href: '/onboarding', icon: PlusCircle },
    { label: 'Scanner', href: '/scanner', icon: ScanLine },
    { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-zinc-200 text-zinc-500 py-2 px-3">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                isActive ? 'text-zinc-950 font-bold scale-105' : 'hover:text-zinc-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-zinc-950 stroke-[2.5]' : 'stroke-2'}`} />
              <span className="text-[10px]">{item.label}</span>
              {isActive && <div className="w-1 h-1 rounded-full bg-zinc-950 mt-0.5" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
