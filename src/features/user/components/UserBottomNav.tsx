'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Ticket, QrCode, Car, User } from 'lucide-react';

export const UserBottomNav = () => {
  const pathname = usePathname();

  const navItems = [
    { label: 'Explore', href: '/explore', icon: Compass },
    { label: 'Bookings', href: '/bookings', icon: Ticket },
    { label: 'Active Pass', href: '/active-ticket', icon: QrCode, badge: 'Live' },
    { label: 'Garage', href: '/garage', icon: Car },
    { label: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-zinc-200 text-zinc-500 py-2 px-3">
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/explore' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                isActive ? 'text-zinc-950 font-bold scale-105' : 'hover:text-zinc-800'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-zinc-950 stroke-[2.5]' : 'stroke-2'}`} />
                {item.badge && (
                  <span className="absolute -top-1 -right-3 text-[9px] font-black bg-zinc-950 text-white px-1 rounded-full">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px]">{item.label}</span>
              {isActive && <div className="w-1 h-1 rounded-full bg-zinc-950 mt-0.5" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
