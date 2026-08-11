-- ====================================================================
-- PARK DADY — SUPABASE STORAGE BUCKETS & POLICIES SETUP
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ====================================================================

-- 1. CREATE ALL 4 STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public, avif_autodetection, file_size_limit, allowed_mime_types)
VALUES 
  ('parking-photos', 'parking-photos', true, false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg']),
  ('id-documents', 'id-documents', false, false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf']),
  ('selfies', 'selfies', false, false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg']),
  ('avatars', 'avatars', true, false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/jpg'])
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public;

-- 2. CREATE STORAGE RLS POLICIES FOR UPLOAD & ACCESS

-- Parking Photos (Public read & upload)
DROP POLICY IF EXISTS "Public read parking photos" ON storage.objects;
CREATE POLICY "Public read parking photos" ON storage.objects 
  FOR SELECT USING (bucket_id = 'parking-photos');

DROP POLICY IF EXISTS "Anyone upload parking photos" ON storage.objects;
CREATE POLICY "Anyone upload parking photos" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'parking-photos');

-- ID Documents
DROP POLICY IF EXISTS "Anyone upload id-documents" ON storage.objects;
CREATE POLICY "Anyone upload id-documents" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'id-documents');

DROP POLICY IF EXISTS "Anyone read id-documents" ON storage.objects;
CREATE POLICY "Anyone read id-documents" ON storage.objects 
  FOR SELECT USING (bucket_id = 'id-documents');

-- Selfies
DROP POLICY IF EXISTS "Anyone upload selfies" ON storage.objects;
CREATE POLICY "Anyone upload selfies" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'selfies');

DROP POLICY IF EXISTS "Anyone read selfies" ON storage.objects;
CREATE POLICY "Anyone read selfies" ON storage.objects 
  FOR SELECT USING (bucket_id = 'selfies');

-- Avatars
DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
CREATE POLICY "Public read avatars" ON storage.objects 
  FOR SELECT USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Anyone upload avatars" ON storage.objects;
CREATE POLICY "Anyone upload avatars" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'avatars');
