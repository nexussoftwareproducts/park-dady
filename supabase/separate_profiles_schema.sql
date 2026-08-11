-- ====================================================================
-- PARK DADY — CLEAN SEPARATE PROFILES SCHEMA
-- Explicit user_profiles and host_profiles separation
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. DRIVER / USER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. HOST PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.host_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  city TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (verification_status IN ('draft', 'pending_review', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. HOST VERIFICATIONS (KYC) TABLE
CREATE TABLE IF NOT EXISTS public.host_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_profile_id UUID NOT NULL REFERENCES public.host_profiles(id) ON DELETE CASCADE,
  id_type TEXT NOT NULL,
  id_number TEXT,
  front_image_url TEXT NOT NULL,
  back_image_url TEXT,
  selfie_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PARKING SPACES TABLE
CREATE TABLE IF NOT EXISTS public.parking_spaces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_profile_id UUID NOT NULL REFERENCES public.host_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  parking_type TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PARKING IMAGES TABLE
CREATE TABLE IF NOT EXISTS public.parking_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  parking_space_id UUID NOT NULL REFERENCES public.parking_spaces(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_cover BOOLEAN NOT NULL DEFAULT FALSE
);

-- RLS POLICIES FOR ALL TABLES (ALLOW PUBLIC INSERT & SELECT)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.host_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parking_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all user_profiles" ON public.user_profiles FOR ALL USING (true);
CREATE POLICY "Allow all host_profiles" ON public.host_profiles FOR ALL USING (true);
CREATE POLICY "Allow all host_verifications" ON public.host_verifications FOR ALL USING (true);
CREATE POLICY "Allow all parking_spaces" ON public.parking_spaces FOR ALL USING (true);
CREATE POLICY "Allow all parking_images" ON public.parking_images FOR ALL USING (true);
