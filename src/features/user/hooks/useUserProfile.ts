import { useState, useEffect } from 'react';
import { UserProfile } from '../types/user';
import { supabase } from '@/lib/supabase';

const STORAGE_KEY = 'parkdady_user_profile';

const DEFAULT_PROFILE: UserProfile = {
  id: 'usr_guest',
  fullName: '',
  phone: '',
  email: '',
  locationGranted: false,
  notificationsGranted: false,
  isProfileComplete: false,
};

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  useEffect(() => {
    let subscription: any = null;

    async function syncSessionProfile(session: any) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        let currentProfile: UserProfile = stored ? JSON.parse(stored) : DEFAULT_PROFILE;

        if (session?.user) {
          const meta = session.user.user_metadata || {};
          const metaName = meta.full_name || meta.name || meta.user_name || '';
          const metaPhone = session.user.phone || meta.phone || meta.phone_number || '';
          const metaAvatar = meta.avatar_url || meta.picture || '';

          let dbProfile: any = null;
          if (supabase) {
            const { data: userProf } = await supabase
              .from('user_profiles')
              .select('*')
              .eq('id', session.user.id)
              .maybeSingle();

            dbProfile = userProf;
          }

          const fullName = dbProfile?.full_name || currentProfile.fullName || metaName;
          const phone = dbProfile?.phone_number || dbProfile?.phone || currentProfile.phone || metaPhone;
          const email = session.user.email || dbProfile?.email || currentProfile.email;
          const avatarUrl = dbProfile?.avatar_url || metaAvatar || currentProfile.avatarUrl;

          currentProfile = {
            ...currentProfile,
            id: session.user.id,
            email,
            fullName,
            phone,
            avatarUrl,
            lat: dbProfile?.lat || currentProfile.lat,
            lng: dbProfile?.lng || currentProfile.lng,
            address: dbProfile?.address || currentProfile.address,
            locationGranted: Boolean(dbProfile?.lat && dbProfile?.lng) || currentProfile.locationGranted,
            notificationsGranted: Boolean(dbProfile?.notification_enabled) || currentProfile.notificationsGranted,
            isProfileComplete: Boolean(fullName || email || session.user.id),
          };

          // Cache in localStorage immediately
          localStorage.setItem(STORAGE_KEY, JSON.stringify(currentProfile));
        }

        setProfile(currentProfile);
      } catch (e) {
        console.error('Failed to load user profile from storage/Supabase', e);
      } finally {
        setIsLoaded(true);
      }
    }

    if (supabase) {
      // 1. Initial session load
      supabase.auth.getSession().then(({ data: { session } }) => {
        syncSessionProfile(session);
      });

      // 2. Subscribe to auth changes (e.g. OAuth callback completion)
      const { data: subData } = supabase.auth.onAuthStateChange((_event, session) => {
        syncSessionProfile(session);
      });
      subscription = subData.subscription;
    } else {
      setIsLoaded(true);
    }

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, []);


  const saveProfile = async (updates: Partial<UserProfile>) => {
    const updated = { ...profile, ...updates };
    setProfile(updated);

    try {
      // Save locally
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

      // Sync directly to Supabase public.user_profiles table
      if (supabase && updated.id && updated.id !== 'usr_guest') {
        const payload: Record<string, any> = {
          id: updated.id,
          email: updated.email,
          full_name: updated.fullName,
          phone_number: updated.phone,
          avatar_url: updated.avatarUrl,
        };

        if (updated.lat !== undefined) payload.lat = updated.lat;
        if (updated.lng !== undefined) payload.lng = updated.lng;
        if (updated.address !== undefined) payload.address = updated.address;
        if (updated.notificationsGranted !== undefined) payload.notification_enabled = updated.notificationsGranted;

        await supabase.from('user_profiles').upsert(payload);
      }
    } catch (e) {
      console.error('Failed to save user profile to Supabase user_profiles table', e);
    }
  };

  const updateLocation = (lat: number, lng: number, address: string) => {
    saveProfile({
      lat,
      lng,
      address,
      locationGranted: true,
    });
  };

  return {
    profile,
    isLoaded,
    saveProfile,
    updateLocation,
  };
}
