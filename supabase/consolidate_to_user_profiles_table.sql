-- ====================================================================
-- PARK DADY — USE SINGLE "public.user_profiles" TABLE EXCLUSIVELY
-- Run this query in Supabase SQL Editor:
-- Dashboard → SQL Editor → New Query → Run
-- ====================================================================

-- 1. Ensure public.user_profiles table exists with all necessary columns
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  phone_number TEXT,
  avatar_url TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  address TEXT,
  notification_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Migrate any existing data from old profiles table to user_profiles (if profiles exists)
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename = 'profiles') THEN
    INSERT INTO public.user_profiles (id, email, full_name, avatar_url, phone_number, lat, lng, address, notification_enabled)
    SELECT
      id,
      email,
      full_name,
      avatar_url,
      phone_number,
      lat,
      lng,
      address,
      COALESCE(notification_enabled, true)
    FROM public.profiles
    ON CONFLICT (id) DO NOTHING;

    -- Drop old profiles table
    DROP TABLE IF EXISTS public.profiles CASCADE;
  END IF;
END $$;

-- 3. Create or update trigger function on auth.users -> public.user_profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'Driver'),
    new.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.user_profiles.full_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, public.user_profiles.avatar_url);

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Re-attach trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Enable RLS and add public access policy for user_profiles
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public access user_profiles" ON public.user_profiles;
CREATE POLICY "Public access user_profiles" ON public.user_profiles
  FOR ALL USING (true) WITH CHECK (true);
