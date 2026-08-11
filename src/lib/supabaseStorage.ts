import { supabase } from '@/lib/supabase';

/**
 * Uploads a base64 data URL or File object to Supabase Storage bucket.
 * Bucket names: 'id-documents' | 'selfies' | 'parking-photos' | 'avatars'
 */
export async function uploadToSupabaseStorage(
  fileOrBase64: File | string,
  bucket: 'id-documents' | 'selfies' | 'parking-photos' | 'avatars',
  folderName: string = 'public'
): Promise<string> {
  if (!supabase) {
    return typeof fileOrBase64 === 'string' ? fileOrBase64 : URL.createObjectURL(fileOrBase64);
  }

  try {
    let fileBlob: Blob;
    let fileExt = 'jpeg';

    if (typeof fileOrBase64 === 'string') {
      if (!fileOrBase64.startsWith('data:')) {
        return fileOrBase64; // Already a URL
      }
      // Convert base64 data URL to Blob
      const parts = fileOrBase64.split(';base64,');
      const mimeType = parts[0].split(':')[1] || 'image/jpeg';
      fileExt = mimeType.split('/')[1] || 'jpeg';
      const byteCharacters = atob(parts[1]);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      fileBlob = new Blob([byteArray], { type: mimeType });
    } else {
      fileBlob = fileOrBase64;
      fileExt = fileOrBase64.name.split('.').pop() || 'jpeg';
    }

    const fileName = `${folderName}/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;

    // Auto-create bucket if missing
    try {
      await supabase.storage.createBucket(bucket, {
        public: bucket === 'parking-photos' || bucket === 'avatars',
      });
    } catch {}

    // Upload to Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, fileBlob, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.warn(`Supabase Storage upload error for bucket '${bucket}':`, error.message);
      // Fallback: return data URL if bucket doesn't exist yet
      return typeof fileOrBase64 === 'string' ? fileOrBase64 : URL.createObjectURL(fileOrBase64);
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error('Storage upload exception:', err);
    return typeof fileOrBase64 === 'string' ? fileOrBase64 : URL.createObjectURL(fileOrBase64);
  }
}
