'use client';

import React, { useState } from 'react';
import { Hourglass, RefreshCw, LogOut, Check, ArrowRight, User, ArrowLeft, AlertCircle } from 'lucide-react';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import Link from 'next/link';

interface HostApplicationStatusProps {
  hostApp: HostRegistrationApplication;
  selfieUrl?: string;
  googleUser?: { name: string; email: string; avatar: string } | null;
  onSignOut?: () => void;
  onCheckApprovalStatus?: () => void;
  checkingStatus?: boolean;
  statusMessage?: string;
}

const maskMobileNumber = (phone?: string) => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length >= 4) {
    const last4 = digits.slice(-4);
    return `+91 ••••• ${last4}`;
  }
  return phone;
};

const AnimatedHourglass = () => {
  return (
    <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
      {/* Outer Glow Ring */}
      <div className="absolute inset-0 rounded-full bg-amber-400/20 animate-ping pointer-events-none" />

      {/* Main Yellow Badge Circle */}
      <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 via-yellow-400 to-amber-300 text-gray-950 flex items-center justify-center shadow-xl shadow-amber-400/25 ring-8 ring-amber-50 relative z-10">
        <div className="relative w-12 h-12 flex items-center justify-center animate-hourglassFlip">
          <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12 text-gray-950 stroke-current stroke-[1.75]" strokeLinecap="round" strokeLinejoin="round">
            {/* Hourglass Glass Shell */}
            <path d="M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L13.828 14a2 2 0 0 1 0-2.828l2.586-2.414A2 2 0 0 0 17 7.343V2M7 22v-4.172a2 2 0 0 1 .586-1.414L10.172 14a2 2 0 0 0 0-2.828L7.586 8.757A2 2 0 0 1 7 7.343V2" />

            {/* Trickling Sand Line */}
            <path d="M12 10v6" className="stroke-amber-950 stroke-[2] stroke-dasharray-[3_2] animate-sandStream" />

            {/* Top Sand Fill (Full Top Chamber) */}
            <path d="M7.5 4.5h9l-4.5 5.5z" className="fill-amber-950 stroke-none" />

            {/* Bottom Sand Mound (Small Low Base) */}
            <path d="M10 20.5h4l-2-1.5z" className="fill-amber-950 stroke-none" />
          </svg>
        </div>
      </div>

      <style jsx>{`
        @keyframes hourglassFlip {
          0%, 85% { transform: rotate(0deg); }
          100% { transform: rotate(180deg); }
        }
        @keyframes sandStream {
          0% { stroke-dashoffset: 0; opacity: 0.4; }
          50% { stroke-dashoffset: 6; opacity: 1; }
          100% { stroke-dashoffset: 12; opacity: 0.4; }
        }
        .animate-hourglassFlip {
          animation: hourglassFlip 7s cubic-bezier(0.45, 0, 0.15, 1) infinite;
        }
        .animate-sandStream {
          animation: sandStream 0.5s linear infinite;
        }
      `}</style>
    </div>
  );
};

export const HostApplicationStatus: React.FC<HostApplicationStatusProps> = ({
  hostApp,
  selfieUrl = '',
  googleUser = null,
  onSignOut,
  onCheckApprovalStatus,
  checkingStatus = false,
  statusMessage = '',
}) => {
  const isApproved = hostApp?.status === 'approved';
  const [imgFailed, setImgFailed] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);

  const avatarSrc = !imgFailed && (selfieUrl || googleUser?.avatar || hostApp?.kyc?.selfieUrl);
  const displayPhone = maskMobileNumber(hostApp?.basicInfo?.mobileNumber || hostApp?.email);

  const handleConfirmExit = () => {
    setShowExitModal(false);
    if (onSignOut) {
      onSignOut();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <div className="max-w-md mx-auto w-full min-h-[calc(100vh-80px)] flex flex-col justify-between px-6 py-6 pb-28 font-[Inter,system-ui,sans-serif] animate-fadeIn relative">
      {/* 1. TOP HEADER WITH BACK & EXIT BUTTON */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-4 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowExitModal(true)}
            className="p-2 -ml-2 rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            title="Back / Exit"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>

          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt=""
              onError={() => setImgFailed(true)}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-amber-400/50"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-yellow-400 to-amber-500 flex items-center justify-center text-sm font-bold text-gray-900 ring-2 ring-amber-400/30 shadow-xs">
              {(hostApp?.basicInfo?.fullName || 'H').charAt(0).toUpperCase() || <User className="w-5 h-5 text-gray-900" />}
            </div>
          )}

          <div>
            <h1 className="text-sm font-bold text-gray-900">{hostApp?.basicInfo?.fullName || 'Host User'}</h1>
            <p className="text-xs text-gray-400 font-mono">{displayPhone}</p>
          </div>
        </div>

        {onSignOut && (
          <button
            onClick={() => setShowExitModal(true)}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            title="Sign Out / Exit"
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 2. CENTER CONTENT: ANIMATED HOURGLASS WITH TRICKLING SAND */}
      {!isApproved ? (
        <div className="my-auto text-center space-y-4 px-4 py-8">
          <AnimatedHourglass />

          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Application Under Review</h2>
            <p className="text-xs text-gray-500 max-w-xs mx-auto leading-relaxed">
              We are verifying your host details. Verification is usually completed within <strong>2–4 hours</strong>.
            </p>
          </div>
        </div>
      ) : (
        /* Approved Screen */
        <div className="my-auto text-center space-y-4 px-4 py-8">
          <div className="w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30 ring-8 ring-emerald-50 animate-popIn">
            <Check className="w-10 h-10 stroke-[3]" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-gray-900">Host Account Approved!</h2>
            <p className="text-xs text-gray-500">Your parking space is live and ready to receive bookings.</p>
          </div>
          <Link
            href="/host/dashboard"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold text-xs shadow-md transition-all"
          >
            <span>Go to Host Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* 3. ALWAYS-FIXED BOTTOM ACTION BAR */}
      {!isApproved && (
        <div className="fixed bottom-6 left-0 right-0 z-40 pointer-events-none px-6">
          <div className="max-w-md mx-auto pointer-events-auto space-y-2 text-center">
            {onCheckApprovalStatus && (
              <button
                onClick={onCheckApprovalStatus}
                disabled={checkingStatus}
                className="w-full py-4 px-6 rounded-2xl bg-yellow-400 hover:bg-yellow-500 active:scale-[0.98] disabled:opacity-50 text-gray-950 text-sm font-extrabold flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-yellow-400/20 border border-yellow-300"
              >
                <RefreshCw className={`w-5 h-5 ${checkingStatus ? 'animate-spin' : ''}`} />
                <span>{checkingStatus ? 'Checking Status...' : 'Check Approval Status'}</span>
              </button>
            )}

            {statusMessage && (
              <p className="text-xs font-semibold text-amber-900 bg-amber-50/95 px-3.5 py-1.5 rounded-xl border border-amber-200 inline-block shadow-xs animate-fadeIn">
                {statusMessage}
              </p>
            )}
          </div>
        </div>
      )}

      {/* 4. EXIT CONFIRMATION MODAL POPUP */}
      {showExitModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center space-y-4 shadow-2xl border border-gray-100 animate-scaleUp">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto ring-4 ring-amber-50">
              <AlertCircle className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-gray-900">Are you sure you want to exit?</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Your host application will remain safely saved in pending status. You can check back anytime.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => setShowExitModal(false)}
                className="py-3 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmExit}
                className="py-3 px-4 rounded-xl bg-yellow-400 hover:bg-yellow-500 text-gray-900 text-xs font-bold shadow-sm transition-all"
              >
                Yes, Exit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
