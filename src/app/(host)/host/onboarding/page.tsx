'use client';

import React from 'react';
import { HostPortalFlow } from '@/features/host/components/HostPortalFlow';

export default function HostOnboardingPage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col justify-center py-6">
      <HostPortalFlow />
    </main>
  );
}
