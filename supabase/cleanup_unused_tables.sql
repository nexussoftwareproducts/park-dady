-- ====================================================================
-- OPTIONAL CLEANUP: DROP UNUSED TABLES (BOOKINGS, PAYMENTS, NOTIFICATIONS)
-- Run in Supabase SQL Editor if you want strictly active onboarding tables only
-- ====================================================================

DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.bookings CASCADE;
DROP TABLE IF EXISTS public.notifications CASCADE;
