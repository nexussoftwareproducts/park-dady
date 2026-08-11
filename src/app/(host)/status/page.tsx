'use client';

import React, { useState, useEffect } from 'react';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import { HostApplicationStatus } from '@/features/host/components/HostApplicationStatus';
import { Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function VerificationStatusPage() {
  const [appStatus, setAppStatus] = useState<HostRegistrationApplication | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('parkdady_current_host_app');
    if (saved) {
      try {
        setAppStatus(JSON.parse(saved));
      } catch {}
    }
  }, []);

  if (!appStatus) {
    return (
      <div className="max-w-md mx-auto py-12 px-4 text-center space-y-4">
        <Clock className="w-10 h-10 text-gray-400 mx-auto" />
        <h2 className="text-base font-bold text-gray-900">No Host Application Found</h2>
        <p className="text-xs text-gray-500">Complete the onboarding wizard to submit your space.</p>
        <Link
          href="/host/onboarding"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold text-xs shadow-sm"
        >
          <span>Start Host Onboarding</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return <HostApplicationStatus hostApp={appStatus} />;
}
