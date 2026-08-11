'use client';

import React from 'react';
import { ShieldCheck, LogOut, Clock, CheckCircle2, RefreshCw, ArrowRight, Sparkles, Check } from 'lucide-react';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import Link from 'next/link';

interface HostProfileProps {
  hostApp: HostRegistrationApplication;
  selfieUrl: string;
  googleUser: { name: string; email: string; avatar: string } | null;
  onSignOut: () => void;
  onCheckApprovalStatus?: () => void;
  checkingStatus?: boolean;
  statusMessage?: string;
}

export const HostProfile: React.FC<HostProfileProps> = ({
  hostApp,
  selfieUrl,
  googleUser,
  onSignOut,
  onCheckApprovalStatus,
  checkingStatus = false,
  statusMessage = '',
}) => {
  const isApproved = hostApp?.status === 'approved';
  const refId = `#PKD-${(hostApp?.id || '100000').slice(-6).toUpperCase()}`;

  return (
    <div className="max-w-md mx-auto w-full min-h-[calc(100vh-40px)] flex flex-col justify-between px-4 py-5 font-[Inter,system-ui,sans-serif] animate-fadeIn">
      {/* 1. TOP HEADER & USER CARD */}
      <div className="space-y-5">
        <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-gray-100 shadow-xs">
          <div className="flex items-center gap-3">
            {(selfieUrl || googleUser?.avatar) ? (
              <img
                src={selfieUrl || googleUser?.avatar}
                alt=""
                className={`w-11 h-11 rounded-xl object-cover ring-2 ${isApproved ? 'ring-emerald-400' : 'ring-amber-400'}`}
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-yellow-400 to-amber-500 flex items-center justify-center text-base font-black text-gray-900 shadow-sm">
                {(hostApp?.basicInfo?.fullName || 'H').charAt(0)}
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-gray-900">{hostApp?.basicInfo?.fullName || 'Host User'}</h1>
                {isApproved ? (
                  <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" /> Approved
                  </span>
                ) : (
                  <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200/80 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    Under Review
                  </span>
                )}
              </div>
              <p className="text-[11px] text-gray-400">{hostApp?.basicInfo?.mobileNumber || hostApp?.email || ''}</p>
            </div>
          </div>

          <button
            onClick={onSignOut}
            className="w-9 h-9 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-700 flex items-center justify-center transition-colors border border-gray-100"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* ── STATE 1: PENDING REVIEW SCREEN ── */}
        {!isApproved && (
          <div className="space-y-4">
            {/* HERO APPLICATION TRACKER CARD */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-gray-900 via-gray-900 to-black text-white p-6 shadow-xl border border-gray-800 space-y-4">
              <div className="absolute top-0 right-0 w-36 h-36 bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-400/15 text-yellow-400 flex items-center justify-center">
                    <Clock className="w-4 h-4 animate-pulse" />
                  </div>
                  <span className="text-xs font-bold text-gray-200">Application Status</span>
                </div>
                <span className="text-[10px] font-mono font-bold text-yellow-400 bg-gray-800 px-2.5 py-1 rounded-md border border-gray-700">
                  {refId}
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-white tracking-tight">Verification Under Review</h2>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Our compliance team is auditing your government ID and parking spot location. Verification takes <strong>2–4 hours</strong>.
                </p>
              </div>

              <div className="pt-3 border-t border-gray-800 flex items-center justify-between text-xs">
                <span className="text-gray-400 text-[11px]">Submitted Space:</span>
                <span className="font-bold text-yellow-400 truncate max-w-[170px]">
                  {hostApp?.firstParking?.name || 'My Parking Space'}
                </span>
              </div>
            </div>

            {/* VERIFICATION TIMELINE TRACKER */}
            <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-xs space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Verification Steps</p>

              <div className="space-y-3">
                {/* Step 1 */}
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <span className="font-bold text-gray-900">1. Basic Info & Govt ID</span>
                    <span className="text-[10px] font-semibold text-emerald-600">Submitted</span>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <span className="font-bold text-gray-900">2. Space Details & GPS Location</span>
                    <span className="text-[10px] font-semibold text-emerald-600">Submitted</span>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Clock className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <div className="flex-1 flex items-center justify-between">
                    <span className="font-bold text-gray-900">3. Physical Safety & Document Audit</span>
                    <span className="text-[10px] font-semibold text-amber-700">In Progress</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STATE 2: APPROVED SCREEN ── */}
        {isApproved && (
          <div className="space-y-5">
            <div className="p-6 rounded-3xl bg-white border border-emerald-100 shadow-sm space-y-4 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto ring-8 ring-emerald-50 shadow-lg shadow-emerald-600/30 animate-popIn">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>

              <div className="space-y-1 animate-fadeIn">
                <h2 className="text-lg font-bold text-gray-900">Host Account Approved!</h2>
                <p className="text-xs text-gray-500 leading-relaxed">
                  Your parking space <strong>{hostApp?.firstParking?.name || 'Space'}</strong> is verified & live for driver bookings.
                </p>
              </div>
            </div>

            <Link
              href="/host/dashboard"
              className="w-full py-3.5 px-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 active:scale-[0.99] text-gray-900 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <span>Continue to Host Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* 2. BOTTOM STICKY ACTION BAR */}
      {!isApproved && (
        <div className="pt-4 pb-2 space-y-2 text-center bg-white/80 backdrop-blur-md rounded-2xl border border-gray-100 p-3 mt-4">
          {onCheckApprovalStatus && (
            <button
              onClick={onCheckApprovalStatus}
              disabled={checkingStatus}
              className="w-full py-3.5 px-4 rounded-xl bg-yellow-400 hover:bg-yellow-500 active:scale-[0.99] disabled:opacity-50 text-gray-900 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <RefreshCw className={`w-4 h-4 ${checkingStatus ? 'animate-spin' : ''}`} />
              {checkingStatus ? 'Checking Status...' : 'Check Approval Status'}
            </button>
          )}

          {statusMessage && (
            <p className="text-xs font-medium text-amber-800 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200/60 inline-block animate-fadeIn">
              {statusMessage}
            </p>
          )}

          <button
            onClick={() => {
              const pendingApp = { ...hostApp, status: 'pending_review' as const };
              localStorage.setItem('parkdady_current_host_app', JSON.stringify(pendingApp));
              window.location.href = '/host/onboarding';
            }}
            className="w-full py-2 px-3 rounded-lg text-[10px] text-gray-400 hover:text-gray-600 transition-colors font-medium"
          >
            🔄 Dev Tool: Lock Profile to Pending Review
          </button>
        </div>
      )}
    </div>
  );
};
