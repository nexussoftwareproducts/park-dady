'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, CreditCard, HelpCircle, ShieldCheck } from 'lucide-react';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import { ProfileHeader } from './ProfileHeader';
import { ProfileMenuGroup } from './ProfileMenuGroup';
import { ProfileMenuItem } from './ProfileMenuItem';
import { HostLegalModal } from './HostLegalModal';
import { ManageProfileModal } from './ManageProfileModal';

export const HostProfileView: React.FC = () => {
  const router = useRouter();
  const [hostApp, setHostApp] = useState<HostRegistrationApplication | null>(null);
  const [activeLegalDoc, setActiveLegalDoc] = useState<'terms' | 'privacy' | 'protection' | null>(null);
  const [showManageModal, setShowManageModal] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('parkdady_current_host_app');
      if (saved) {
        setHostApp(JSON.parse(saved));
      }
    } catch (e) {}
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('parkdady_current_host_app');
    router.push('/host/onboarding');
  };

  const hostName = hostApp?.basicInfo?.fullName || 'Sangamesh';
  const hostPhone = hostApp?.basicInfo?.mobileNumber || '+91 9741338102';
  const hostEmail = hostApp?.email || 'host@parkdady.com';
  const selfieUrl = hostApp?.kyc?.selfieUrl || '';
  const spaceName = hostApp?.firstParking?.name || 'Vijaya Nagar Spot';
  const govtIdType = hostApp?.kyc?.idType || 'aadhaar';

  return (
    <div className="max-w-md mx-auto w-full min-h-screen bg-gray-50/50 px-4 py-6 space-y-6 font-[Inter,system-ui,sans-serif] animate-fadeIn pb-24">
      {/* 1. HEADER WITH TOP 3-DOTS MENU & PROFILE CIRCLE BADGE */}
      <ProfileHeader
        fullName={hostName}
        mobileNumber={hostPhone}
        email={hostEmail}
        avatarUrl={selfieUrl}
        govtIdType={govtIdType}
        parkingSpaceName={spaceName}
        onOpenSettings={() => setShowManageModal(true)}
        onOpenKnowMore={() => setActiveLegalDoc('terms')}
        onSignOut={handleSignOut}
      />

      {/* 2. MENU GROUP: ACCOUNT & PAYOUTS */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 px-1">Account & Settings</span>
        <ProfileMenuGroup>
          <ProfileMenuItem
            icon={User}
            title="Manage Host Profile"
            subtitle={`${hostName} • ${spaceName}`}
            onClick={() => setShowManageModal(true)}
          />
          <ProfileMenuItem
            icon={CreditCard}
            title="Bank & Payout Account"
            subtitle="HDFC Bank • • • • 4892 (Active)"
          />
          <ProfileMenuItem
            icon={ShieldCheck}
            title="₹50,000 Host Protection"
            subtitle="Property & Damage Guarantee"
            onClick={() => setActiveLegalDoc('protection')}
          />
          <ProfileMenuItem
            icon={HelpCircle}
            title="Help Center & Support"
            subtitle="24/7 Host Assistance"
          />
        </ProfileMenuGroup>
      </div>

      {/* 3. MODALS */}
      <HostLegalModal
        type={activeLegalDoc}
        onClose={() => setActiveLegalDoc(null)}
      />

      <ManageProfileModal
        isOpen={showManageModal}
        hostApp={hostApp}
        onClose={() => setShowManageModal(false)}
        onSaveSuccess={(updatedApp) => setHostApp(updatedApp)}
      />
    </div>
  );
};
