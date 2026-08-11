'use client';

import React, { useState, useEffect } from 'react';
import { X, User, Phone, Mail, Lock, Check, Save, PhoneCall } from 'lucide-react';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import { updateHostProfileInSupabase } from '@/lib/supabaseHostService';

interface ManageProfileModalProps {
  isOpen: boolean;
  hostApp: HostRegistrationApplication | null;
  onClose: () => void;
  onSaveSuccess: (updatedApp: HostRegistrationApplication) => void;
}

export const ManageProfileModal: React.FC<ManageProfileModalProps> = ({
  isOpen,
  hostApp,
  onClose,
  onSaveSuccess,
}) => {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [email, setEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (hostApp) {
      setFullName(hostApp.basicInfo?.fullName || '');
      setMobileNumber(hostApp.basicInfo?.mobileNumber || '');
      setEmergencyContact(hostApp.basicInfo?.emergencyContact || '');
      setEmail(hostApp.email || 'host@parkdady.com');
    }
  }, [hostApp, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !mobileNumber.trim()) return;

    setIsSaving(true);

    try {
      const existing = localStorage.getItem('parkdady_current_host_app');
      const appData: HostRegistrationApplication = existing
        ? JSON.parse(existing)
        : (hostApp || ({} as HostRegistrationApplication));

      const updatedApp: HostRegistrationApplication = {
        ...appData,
        basicInfo: {
          ...appData.basicInfo,
          fullName: fullName.trim(),
          mobileNumber: mobileNumber.trim(),
          emergencyContact: emergencyContact.trim(),
        },
      };

      localStorage.setItem('parkdady_current_host_app', JSON.stringify(updatedApp));

      // Persist directly to Supabase DB `host_profiles` table
      await updateHostProfileInSupabase(updatedApp);

      setSuccessMsg('Profile updated successfully in DB!');
      setTimeout(() => {
        setIsSaving(false);
        setSuccessMsg('');
        onSaveSuccess(updatedApp);
        onClose();
      }, 600);
    } catch (err) {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-5 shadow-2xl border border-gray-100 animate-scaleUp relative">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-yellow-400 text-gray-950 flex items-center justify-center font-bold">
              <User className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-gray-900">Manage Host Profile</h3>
              <p className="text-[10px] text-gray-400">Update owner name & contact numbers</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Owner Full Name */}
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-gray-500" /> Owner Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Sangamesh"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 focus:bg-white transition-all"
            />
          </div>

          {/* Primary Mobile Number */}
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-gray-500" /> Primary Phone Number
            </label>
            <input
              type="tel"
              required
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              placeholder="e.g. +919741338102"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 focus:bg-white transition-all font-mono"
            />
          </div>

          {/* Alternative / Emergency Contact Number */}
          <div className="space-y-1 text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <PhoneCall className="w-3.5 h-3.5 text-gray-500" /> Alternative Contact Number (Optional)
            </label>
            <input
              type="tel"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="e.g. +91 9876543210"
              className="w-full px-4 py-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 focus:bg-white transition-all font-mono"
            />
          </div>

          {/* Read-Only Auth Email */}
          <div className="space-y-1 text-left opacity-75">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-gray-400" /> Account Email
              </label>
              <span className="text-[9px] font-bold text-gray-400 flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-full">
                <Lock className="w-2.5 h-2.5" /> Cannot be changed
              </span>
            </div>
            <input
              type="email"
              disabled
              value={email}
              className="w-full px-4 py-3 rounded-2xl bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-500 cursor-not-allowed select-none"
            />
          </div>

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-center gap-1.5 animate-fadeIn">
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="py-3.5 px-4 rounded-2xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-all"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="py-3.5 px-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-gray-950 text-xs font-extrabold shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSaving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
