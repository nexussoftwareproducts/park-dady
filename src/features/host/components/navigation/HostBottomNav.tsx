'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Car, QrCode, CalendarCheck, User } from 'lucide-react';

export const HostBottomNav: React.FC = () => {
  const pathname = usePathname();
  const [isApproved, setIsApproved] = React.useState(false);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('parkdady_current_host_app');
      if (saved) {
        const app = JSON.parse(saved);
        if (app && app.status === 'approved') {
          setIsApproved(true);
          return;
        }
      }
    } catch (e) {}
    setIsApproved(false);
  }, [pathname]);

  // Hide bottom nav during onboarding, status views, space details subpages, or if host is not approved
  if (
    !isApproved ||
    pathname === '/host/onboarding' ||
    pathname === '/host' ||
    pathname === '/onboarding' ||
    pathname === '/status' ||
    pathname === '/host/status' ||
    (pathname.startsWith('/host/spaces/') && pathname !== '/host/spaces')
  ) {
    return null;
  }

  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(14);
      } catch (e) {}
    }
  };

  const navItems = [
    { label: 'Home', href: '/host/dashboard', icon: Home },
    { label: 'Spaces', href: '/host/spaces', icon: Car },
    { label: 'Scan', href: '/host/scanner', icon: QrCode, isHero: true },
    { label: 'Bookings', href: '/host/bookings', icon: CalendarCheck },
    { label: 'Profile', href: '/host/profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-[99999] w-full pointer-events-none pb-[env(safe-area-inset-bottom,0px)]">
      <nav className="pointer-events-auto w-full bg-white/95 backdrop-blur-xl border-t border-gray-100 shadow-[0_-6px_25px_rgba(0,0,0,0.06)] font-[Inter,system-ui,sans-serif] px-3 py-1.5 transition-all duration-300 ease-out">
        <div className="max-w-md mx-auto flex items-center justify-around relative">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/host/dashboard' && pathname.startsWith(item.href));

            // HIGH PRIORITY HERO CENTRAL SCAN BUTTON
            if (item.isHero) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={triggerHaptic}
                  className="relative -mt-6 flex flex-col items-center justify-center group active:scale-90 transition-transform duration-200"
                >
                  <div className={`w-13 h-13 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300 ${
                    isActive
                      ? 'bg-gradient-to-tr from-yellow-400 via-amber-400 to-yellow-300 text-gray-900 ring-4 ring-yellow-100 shadow-yellow-400/50 scale-105'
                      : 'bg-gray-900 text-yellow-400 hover:bg-gray-800 ring-4 ring-white shadow-gray-900/30'
                  }`}>
                    <Icon className="w-6 h-6 stroke-[2.5]" />
                  </div>
                  <span className={`text-[10px] font-bold mt-1 tracking-tight ${
                    isActive ? 'text-gray-900' : 'text-gray-500 group-hover:text-gray-900'
                  }`}>
                    {item.label}
                  </span>
                </Link>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={triggerHaptic}
                className="relative flex-1 flex flex-col items-center justify-center pt-2 pb-1 group active:scale-90 transition-transform duration-200"
              >
                {/* Active Top Line Indicator */}
                {isActive && (
                  <div className="absolute top-0 w-7 h-0.5 bg-yellow-400 rounded-full animate-popIn shadow-sm" />
                )}

                {/* Icon */}
                <div className={`p-1 transition-all duration-200 ${
                  isActive ? 'text-gray-900 scale-105' : 'text-gray-400 group-hover:text-gray-600'
                }`}>
                  <Icon className="w-5 h-5" />
                </div>

                {/* Label */}
                <span className={`text-[10px] tracking-tight mt-0.5 transition-colors duration-200 ${
                  isActive ? 'text-gray-900 font-bold' : 'text-gray-400 font-medium'
                }`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
