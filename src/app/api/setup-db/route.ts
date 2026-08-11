import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Missing Supabase config' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const results: { step: string; status: string; error?: string }[] = [];

  // Create storage buckets
  const buckets = [
    { name: 'id-documents', public: false },
    { name: 'selfies', public: false },
    { name: 'parking-photos', public: true },
    { name: 'avatars', public: true },
  ];

  for (const bucket of buckets) {
    const { error } = await supabase.storage.createBucket(bucket.name, {
      public: bucket.public,
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/heic'],
      fileSizeLimit: 10 * 1024 * 1024, // 10MB
    });

    if (error && !error.message.includes('already exists')) {
      results.push({ step: `Bucket: ${bucket.name}`, status: 'error', error: error.message });
    } else {
      results.push({ step: `Bucket: ${bucket.name}`, status: error ? 'exists' : 'created' });
    }
  }

  // SQL to run in Supabase SQL Editor (can't run DDL with anon key)
  const sqlToRun = `
-- ====================================================================
-- PARK DADY — DATABASE SCHEMA
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  phone_number TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'host', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NEW.raw_user_meta_data->>'picture')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. HOST PROFILES
CREATE TABLE IF NOT EXISTS public.host_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  emergency_contact TEXT,
  city TEXT NOT NULL,
  terms_accepted BOOLEAN NOT NULL DEFAULT FALSE,
  verification_status TEXT NOT NULL DEFAULT 'draft'
    CHECK (verification_status IN ('draft', 'submitted', 'pending_review', 'approved', 'rejected')),
  rejection_reason TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_host UNIQUE (user_id)
);

-- 3. HOST VERIFICATIONS (KYC)
CREATE TABLE IF NOT EXISTS public.host_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_profile_id UUID NOT NULL REFERENCES public.host_profiles(id) ON DELETE CASCADE,
  id_type TEXT NOT NULL CHECK (id_type IN ('aadhaar', 'driving_licence', 'passport', 'voter_id')),
  id_number TEXT,
  front_image_url TEXT NOT NULL,
  back_image_url TEXT,
  selfie_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PARKING SPACES
CREATE TABLE IF NOT EXISTS public.parking_spaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_profile_id UUID NOT NULL REFERENCES public.host_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  parking_type TEXT NOT NULL CHECK (parking_type IN ('open', 'covered', 'garage', 'basement')),
  address TEXT NOT NULL,
  landmark TEXT,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  total_spaces INT NOT NULL DEFAULT 1,
  vehicle_types TEXT[] NOT NULL DEFAULT '{"car"}',
  amenities TEXT[] DEFAULT '{}',
  hourly_price NUMERIC(10, 2) DEFAULT 0,
  daily_price NUMERIC(10, 2),
  monthly_price NUMERIC(10, 2),
  working_days TEXT[] DEFAULT '{"Mon","Tue","Wed","Thu","Fri","Sat","Sun"}',
  opening_time TIME NOT NULL DEFAULT '00:00:00',
  closing_time TIME NOT NULL DEFAULT '23:59:59',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PARKING IMAGES
CREATE TABLE IF NOT EXISTS public.parking_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parking_space_id UUID NOT NULL REFERENCES public.parking_spaces(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_cover BOOLEAN NOT NULL DEFAULT FALSE,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  parking_space_id UUID NOT NULL REFERENCES public.parking_spaces(id) ON DELETE CASCADE,
  ticket_code TEXT UNIQUE NOT NULL,
  vehicle_name TEXT NOT NULL,
  license_plate TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  bay_assignment TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  currency TEXT DEFAULT 'INR',
  payment_status TEXT NOT NULL DEFAULT 'succeeded' CHECK (payment_status IN ('pending', 'succeeded', 'failed', 'refunded')),
  payment_method TEXT NOT NULL DEFAULT 'card',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'approval', 'rejection', 'booking')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. QR GATE SCANS LOG TABLE
CREATE TABLE IF NOT EXISTS public.qr_scans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE,
  ticket_code TEXT NOT NULL,
  scan_type TEXT NOT NULL CHECK (scan_type IN ('ENTRY', 'EXIT')),
  gate_name TEXT DEFAULT 'Barrier Gate 1',
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'verified' CHECK (status IN ('verified', 'flagged', 'completed'))
);

-- 10. VEHICLES GARAGE TABLE
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  license_plate TEXT NOT NULL,
  vehicle_type TEXT NOT NULL DEFAULT 'sedan' CHECK (vehicle_type IN ('sedan', 'suv', 'hatchback', 'ev', 'bike')),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ====================================================================
-- ROW LEVEL SECURITY
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own
CREATE POLICY "Users read own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Host profiles: hosts can manage their own
CREATE POLICY "Host read own" ON public.host_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Host manage own" ON public.host_profiles FOR ALL USING (auth.uid() = user_id);

-- Host verifications: hosts can manage their own
CREATE POLICY "Host read own verification" ON public.host_verifications FOR SELECT 
  USING (host_profile_id IN (SELECT id FROM public.host_profiles WHERE user_id = auth.uid()));
CREATE POLICY "Host manage own verification" ON public.host_verifications FOR ALL 
  USING (host_profile_id IN (SELECT id FROM public.host_profiles WHERE user_id = auth.uid()));

-- Parking spaces: public can read published, hosts manage their own
CREATE POLICY "Public read published spaces" ON public.parking_spaces FOR SELECT USING (is_published = true);
CREATE POLICY "Host manage own spaces" ON public.parking_spaces FOR ALL 
  USING (host_profile_id IN (SELECT id FROM public.host_profiles WHERE user_id = auth.uid()));

-- Parking images: public can read, hosts manage
CREATE POLICY "Public read images" ON public.parking_images FOR SELECT USING (true);
CREATE POLICY "Host manage own images" ON public.parking_images FOR ALL 
  USING (parking_space_id IN (
    SELECT ps.id FROM public.parking_spaces ps 
    JOIN public.host_profiles hp ON ps.host_profile_id = hp.id 
    WHERE hp.user_id = auth.uid()
  ));

-- Bookings: users can manage their own
CREATE POLICY "User read own bookings" ON public.bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "User create booking" ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Payments: users can read their own
CREATE POLICY "User read own payments" ON public.payments FOR SELECT 
  USING (booking_id IN (SELECT id FROM public.bookings WHERE user_id = auth.uid()));

-- Notifications: users read their own
CREATE POLICY "User read own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "User update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

-- ====================================================================
-- STORAGE POLICIES
-- ====================================================================
-- id-documents: only owner can upload/read
CREATE POLICY "User upload own ID docs" ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'id-documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "User read own ID docs" ON storage.objects FOR SELECT 
  USING (bucket_id = 'id-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- selfies: only owner
CREATE POLICY "User upload own selfie" ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'selfies' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "User read own selfie" ON storage.objects FOR SELECT 
  USING (bucket_id = 'selfies' AND auth.uid()::text = (storage.foldername(name))[1]);

-- parking-photos: public read, owner write
CREATE POLICY "Public read parking photos" ON storage.objects FOR SELECT 
  USING (bucket_id = 'parking-photos');
CREATE POLICY "User upload parking photos" ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'parking-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- avatars: public read, owner write
CREATE POLICY "Public read avatars" ON storage.objects FOR SELECT 
  USING (bucket_id = 'avatars');
CREATE POLICY "User upload own avatar" ON storage.objects FOR INSERT 
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
  `;

  return NextResponse.json({
    message: 'Storage buckets setup complete. Run the SQL below in Supabase SQL Editor to create tables.',
    buckets: results,
    sql: sqlToRun,
  });
}
