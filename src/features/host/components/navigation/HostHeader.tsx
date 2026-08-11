'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bell } from 'lucide-react';

export const HostHeader: React.FC = () => {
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

  // Show HostHeader ONLY on host dashboard when approved
  if (!isApproved || pathname !== '/host/dashboard') {
    return null;
  }
  return (
    <header suppressHydrationWarning className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 px-5 py-3 font-[Inter,system-ui,sans-serif] shadow-xs">
      <div suppressHydrationWarning className="max-w-md mx-auto flex items-center justify-between">
        {/* Clean Single Brand Logo Text */}
        <Link href="/host/dashboard" className="flex items-center gap-2 group">
          <span className="text-xl font-black text-gray-950 tracking-tight lowercase">
            park<span className="text-amber-500 font-black">dady</span>
          </span>
        </Link>

        {/* Right Action: Notifications Bell */}
        <button className="w-9 h-9 rounded-2xl bg-gray-50 hover:bg-gray-100 text-gray-700 flex items-center justify-center transition-colors relative border border-gray-150">
          <Bell className="w-4 h-4 text-gray-600" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-yellow-500 ring-2 ring-white"></span>
        </button>
      </div>
    </header>
  );
};
