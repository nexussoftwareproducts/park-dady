-- ====================================================================
-- PARK DADY — PERMISSIVE RLS POLICIES FOR ONBOARDING
-- Run this in Supabase SQL Editor to allow unauthenticated / onboarding host inserts
-- ====================================================================

-- 1. Profiles table policies
DROP POLICY IF EXISTS "Public insert profiles" ON public.profiles;
CREATE POLICY "Public insert profiles" ON public.profiles FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update profiles" ON public.profiles;
CREATE POLICY "Public update profiles" ON public.profiles FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public read profiles" ON public.profiles;
CREATE POLICY "Public read profiles" ON public.profiles FOR SELECT USING (true);

-- 2. Host Profiles table policies
DROP POLICY IF EXISTS "Public insert host profiles" ON public.host_profiles;
CREATE POLICY "Public insert host profiles" ON public.host_profiles FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public update host profiles" ON public.host_profiles;
CREATE POLICY "Public update host profiles" ON public.host_profiles FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public read host profiles" ON public.host_profiles;
CREATE POLICY "Public read host profiles" ON public.host_profiles FOR SELECT USING (true);

-- 3. Host Verifications table policies
DROP POLICY IF EXISTS "Public insert verifications" ON public.host_verifications;
CREATE POLICY "Public insert verifications" ON public.host_verifications FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read verifications" ON public.host_verifications;
CREATE POLICY "Public read verifications" ON public.host_verifications FOR SELECT USING (true);

-- 4. Parking Spaces table policies
DROP POLICY IF EXISTS "Public insert parking spaces" ON public.parking_spaces;
CREATE POLICY "Public insert parking spaces" ON public.parking_spaces FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read parking spaces" ON public.parking_spaces;
CREATE POLICY "Public read parking spaces" ON public.parking_spaces FOR SELECT USING (true);

-- 5. Parking Images table policies
DROP POLICY IF EXISTS "Public insert parking images" ON public.parking_images;
CREATE POLICY "Public insert parking images" ON public.parking_images FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read parking images" ON public.parking_images;
CREATE POLICY "Public read parking images" ON public.parking_images FOR SELECT USING (true);
