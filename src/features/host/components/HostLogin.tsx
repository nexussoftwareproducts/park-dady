'use client';

import React from 'react';
import { Loader2 } from 'lucide-react';

interface HostLoginProps {
  onGoogleLogin: () => void;
  authLoading: boolean;
  loginError: string;
}

export const HostLogin: React.FC<HostLoginProps> = ({
  onGoogleLogin,
  authLoading,
  loginError,
}) => {
  return (
    <div className="max-w-sm mx-auto w-full my-auto px-6 py-20 text-center space-y-8 animate-fadeIn">
      <div className="space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-yellow-400 flex items-center justify-center mx-auto text-2xl font-bold text-gray-900 shadow-sm">
          P
        </div>
        <div>
          <p className="text-xs font-medium text-gray-400 mb-1">Park Dady</p>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Become a host</h1>
        </div>
        <p className="text-sm text-gray-400 leading-relaxed">Sign in with Google to start listing your parking space.</p>
      </div>

      <div className="space-y-3">
        <button
          onClick={onGoogleLogin}
          disabled={authLoading}
          className="w-full py-3.5 px-4 rounded-xl bg-white border border-gray-200 hover:border-gray-300 text-gray-700 text-sm font-medium flex items-center justify-center gap-3 transition-all shadow-sm active:scale-[0.99]"
        >
          {authLoading ? (
            <><Loader2 className="w-4 h-4 animate-spin text-gray-400" /> Connecting to Google...</>
          ) : (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              Continue with Google
            </>
          )}
        </button>

        {loginError && <p className="text-xs text-red-500 font-medium">{loginError}</p>}
      </div>

      <div className="pt-4 border-t border-gray-100">
        <p className="text-[11px] text-gray-400">By continuing, you agree to Park Dady's Terms of Service and Privacy Policy.</p>
      </div>
    </div>
  );
};
