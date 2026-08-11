-- ====================================================================
-- PARK DADY — ADD MISSING COLUMNS + DROP OLD GENERIC PRICING
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ====================================================================

-- ============================================================
-- 1. host_profiles: add emergency_contact if missing
-- ============================================================
ALTER TABLE public.host_profiles
  ADD COLUMN IF NOT EXISTS emergency_contact TEXT;

-- ============================================================
-- 2. parking_spaces: DROP old generic pricing columns
-- ============================================================
ALTER TABLE public.parking_spaces DROP COLUMN IF EXISTS hourly_price;
ALTER TABLE public.parking_spaces DROP COLUMN IF EXISTS daily_price;
ALTER TABLE public.parking_spaces DROP COLUMN IF EXISTS monthly_price;

-- ============================================================
-- 3. parking_spaces: ADD all required columns
-- ============================================================

-- Capacity & publishing
ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS total_spaces INT NOT NULL DEFAULT 1;

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS car_capacity INT NOT NULL DEFAULT 0;

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS bike_capacity INT NOT NULL DEFAULT 0;

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT FALSE;

-- Description & landmark
ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS description TEXT;

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS landmark TEXT;

-- Vehicle types & amenities
ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS vehicle_types TEXT[] NOT NULL DEFAULT '{car}';

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS amenities TEXT[] DEFAULT '{}';

-- Car pricing (ONLY these, no generic)
ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS car_hourly_price NUMERIC(10, 2) DEFAULT 0;

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS car_daily_price NUMERIC(10, 2);

-- Bike pricing (ONLY these, no generic)
ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS bike_hourly_price NUMERIC(10, 2) DEFAULT 0;

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS bike_daily_price NUMERIC(10, 2);

-- Schedule
ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS working_days TEXT[] DEFAULT '{"Mon","Tue","Wed","Thu","Fri","Sat","Sun"}';

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS opening_time TIME NOT NULL DEFAULT '00:00:00';

ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS closing_time TIME NOT NULL DEFAULT '23:59:59';

-- Updated timestamp
ALTER TABLE public.parking_spaces
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- ============================================================
-- 4. parking_images: add display_order if missing
-- ============================================================
ALTER TABLE public.parking_images
  ADD COLUMN IF NOT EXISTS display_order INT DEFAULT 0;

-- ============================================================
-- Done!
-- ============================================================
