'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Loader2, AlertCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState('Verifying Google authentication...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    // Check if Supabase returned an explicit OAuth error in URL query params
    const errorParam = searchParams.get('error_description') || searchParams.get('error');
    if (errorParam) {
      console.error('Supabase OAuth Callback Error:', errorParam);
      setErrorMsg(decodeURIComponent(errorParam).replace(/\+/g, ' '));
      return;
    }

    let unsubscribed = false;

    async function handleAuthCallback() {
      if (!supabase) {
        setErrorMsg('Supabase is not configured properly.');
        return;
      }

      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          console.error('Auth callback session error:', error);
          setErrorMsg(error.message);
          return;
        }

        if (session?.user) {
          const userId = session.user.id;

          const { data: userProf } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();

          const profileData = userProf;



          const isComplete = Boolean(profileData?.phone_number && (profileData?.address || profileData?.lat));

          if (!isComplete) {
            setStatus('Setting up your profile & permissions...');
            if (!unsubscribed) router.push('/user-onboarding');
          } else {
            setStatus('Success! Loading map...');
            if (!unsubscribed) router.push('/explore');
          }

        } else {
          // Listen for auth state change
          const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
            if (newSession?.user && !unsubscribed) {
              subscription.unsubscribe();
              router.push('/explore');
            }
          });

          setTimeout(() => {
            if (!unsubscribed) {
              subscription.unsubscribe();
              // If no session after 4s and no error param, fallback to user-login
              router.push('/user-login');
            }
          }, 4000);
        }
      } catch (err: any) {
        console.error('Callback error:', err);
        setErrorMsg(err.message || 'Authentication failed');
      }
    }

    handleAuthCallback();

    return () => {
      unsubscribed = true;
    };
  }, [router, searchParams]);

  if (errorMsg) {
    return (
      <div className="min-h-screen bg-white text-zinc-950 flex flex-col items-center justify-center p-6 font-[var(--font-noto-sans),Inter,sans-serif]">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-black text-zinc-950">Authentication Error</h1>
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 p-3 rounded-2xl text-left">
              {errorMsg}
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/user-login"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-zinc-950 text-xs font-black transition-all shadow-sm active:scale-95"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-950 flex flex-col items-center justify-center p-6 font-[var(--font-noto-sans),Inter,sans-serif]">
      <div className="text-center space-y-4 max-w-sm">
        <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-zinc-950 flex items-center justify-center font-black text-2xl mx-auto shadow-sm">
          p
        </div>
        <Loader2 className="w-7 h-7 animate-spin text-amber-500 mx-auto" />
        <p className="text-xs font-bold text-zinc-600">{status}</p>
      </div>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
        </div>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
