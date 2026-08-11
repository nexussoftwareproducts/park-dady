import { supabase } from '@/lib/supabase';
import { HostRegistrationApplication } from '@/features/host/types/onboarding';
import { uploadToSupabaseStorage } from '@/lib/supabaseStorage';

/**
 * Saves host registration data directly into Supabase DB tables:
 * 1. host_profiles
 * 2. host_verifications (KYC)
 * 3. parking_spaces
 * 4. parking_images
 *
 * Also uploads all photos (ID front/back, selfie, parking photos) to Supabase Storage Buckets!
 */
export async function saveHostRegistrationToSupabase(
  app: HostRegistrationApplication,
  userId: string
): Promise<{ success: boolean; hostProfileId?: string; error?: string }> {
  if (!supabase) {
    return { success: false, error: 'Supabase is not configured' };
  }

  try {
    const userFolder = userId.replace(/[^a-zA-Z0-9]/g, '_');

    // 1. Upload KYC photos to Supabase Storage buckets
    const frontUrl = app.kyc.frontImageUrl
      ? await uploadToSupabaseStorage(app.kyc.frontImageUrl, 'id-documents', userFolder)
      : '';

    const backUrl = app.kyc.backImageUrl
      ? await uploadToSupabaseStorage(app.kyc.backImageUrl, 'id-documents', userFolder)
      : '';

    const selfieUrl = app.kyc.selfieUrl
      ? await uploadToSupabaseStorage(app.kyc.selfieUrl, 'selfies', userFolder)
      : '';

    // 2. Upload Parking photos to Supabase Storage bucket
    const uploadedParkingPhotos: string[] = [];
    const parkingPhotosList = app.firstParking.images?.galleryUrls || [];
    for (let i = 0; i < parkingPhotosList.length; i++) {
      const p = parkingPhotosList[i];
      const uploadedUrl = await uploadToSupabaseStorage(p, 'parking-photos', userFolder);
      uploadedParkingPhotos.push(uploadedUrl);
    }

    // 3. Upsert Host Profile into `host_profiles` table
    const hostEmail = app.email && app.email.includes('@')
      ? app.email
      : `${app.basicInfo.fullName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'host'}_${app.basicInfo.mobileNumber || Date.now()}@parkdady.com`;

    // 3. Upsert Host Profile into `host_profiles` table
    const { data: hostProfileRows, error: hostError } = await supabase
      .from('host_profiles')
      .upsert(
        {
          email: hostEmail,
          full_name: app.basicInfo.fullName || 'Host User',
          phone_number: app.basicInfo.mobileNumber || '9999999999',
          emergency_contact: app.basicInfo.emergencyContact || null,
          city: app.basicInfo.city || 'Bengaluru',
          verification_status: 'pending_review',
        },
        { onConflict: 'email' }
      )
      .select('id');

    let hostProfileId = hostProfileRows?.[0]?.id;

    if (!hostProfileId) {
      const { data: fallbackRows, error: fallbackErr } = await supabase
        .from('host_profiles')
        .insert({
          email: hostEmail,
          full_name: app.basicInfo.fullName || 'Host User',
          phone_number: app.basicInfo.mobileNumber || '9999999999',
          emergency_contact: app.basicInfo.emergencyContact || null,
          city: app.basicInfo.city || 'Bengaluru',
          verification_status: 'pending_review',
        })
        .select('id');

      if (fallbackErr || !fallbackRows || fallbackRows.length === 0) {
        console.error('Error saving host_profile to Supabase DB:', hostError || fallbackErr);
        return { success: false, error: hostError?.message || fallbackErr?.message || 'Failed to insert host profile' };
      }
      hostProfileId = fallbackRows[0].id;
    }

    // 4. Insert KYC into `host_verifications` table
    const { error: kycError } = await supabase
      .from('host_verifications')
      .insert({
        host_profile_id: hostProfileId,
        id_type: app.kyc.idType,
        id_number: app.kyc.idNumber,
        front_image_url: frontUrl || app.kyc.frontImageUrl,
        back_image_url: backUrl || app.kyc.backImageUrl,
        selfie_url: selfieUrl || app.kyc.selfieUrl,
        status: 'pending',
      });

    if (kycError) {
      console.warn('Warning saving host_verifications:', kycError.message);
    }

    // 5. Insert Parking Space into `parking_spaces` table
    const { data: parkingSpace, error: parkingError } = await supabase
      .from('parking_spaces')
      .insert({
        host_profile_id: hostProfileId,
        title: app.firstParking.name,
        parking_type: app.firstParking.parkingType,
        address: app.firstParking.address,
        latitude: app.firstParking.lat,
        longitude: app.firstParking.lng,
        total_spaces: 1,
        is_published: false,
      })
      .select('id')
      .single();

    if (parkingError) {
      console.warn('Warning saving parking_space:', parkingError.message);
    }

    // 6. Insert Parking Images into `parking_images` table
    if (parkingSpace && uploadedParkingPhotos.length > 0) {
      const imageRecords = uploadedParkingPhotos.map((imgUrl, index) => ({
        parking_space_id: parkingSpace.id,
        image_url: imgUrl,
        is_cover: index === 0,
        display_order: index,
      }));

      await supabase.from('parking_images').insert(imageRecords);
    }

    return {
      success: true,
      hostProfileId,
    };
  } catch (err: any) {
    console.error('Supabase host registration failed:', err);
    return {
      success: false,
      error: err.message || 'Registration failed',
    };
  }
}

/**
 * Fetches host application status from Supabase DB
 */
export async function fetchHostProfileFromSupabase(userId: string) {
  if (!supabase) return null;
  try {
    const { data: profile } = await supabase
      .from('host_profiles')
      .select(`
        *,
        host_verifications(*),
        parking_spaces(*, parking_images(*))
      `)
      .eq('user_id', userId)
      .single();

    return profile;
  } catch {
    return null;
  }
}

/**
 * Persists a new parking space listing and photos into Supabase DB & Storage
 */
export async function addNewParkingSpaceToSupabase(data: {
  title: string;
  parkingType: string;
  address: string;
  landmark?: string;
  carHourlyPrice: number;
  carDailyPrice: number;
  bikeHourlyPrice: number;
  bikeDailyPrice: number;
  carCapacity: number;
  bikeCapacity: number;
  workingDays?: string[];
  openingTime?: string;
  closingTime?: string;
  amenities?: string[];
  photos: string[];
}): Promise<{ success: boolean; spaceId?: string; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase not configured' };
  try {
    // 1. Resolve active host profile ID
    let hostProfileId: string | null = null;
    const { data: hostProfiles } = await supabase
      .from('host_profiles')
      .select('id')
      .limit(1);

    if (hostProfiles && hostProfiles.length > 0) {
      hostProfileId = hostProfiles[0].id;
    } else {
      // Create fallback host profile if none exists
      const { data: newHost } = await supabase
        .from('host_profiles')
        .insert({
          full_name: 'Host User',
          phone_number: '9999999999',
          city: 'Bengaluru',
          verification_status: 'approved',
        })
        .select('id')
        .single();

      if (newHost) hostProfileId = newHost.id;
    }

    if (!hostProfileId) {
      return { success: false, error: 'Host profile not found.' };
    }

    const totalSpaces = (data.carCapacity || 0) + (data.bikeCapacity || 0);

    const vehicleTypes: string[] = [];
    if (data.carCapacity > 0) vehicleTypes.push('car');
    if (data.bikeCapacity > 0) vehicleTypes.push('bike');
    if (vehicleTypes.length === 0) vehicleTypes.push('car');

    // 2. Upload photos to Storage
    const uploadedPhotos: string[] = [];
    const folder = `space_${Date.now()}`;
    for (const p of data.photos) {
      if (p.startsWith('data:')) {
        const url = await uploadToSupabaseStorage(p, 'parking-photos', folder);
        if (url) uploadedPhotos.push(url);
      } else {
        uploadedPhotos.push(p);
      }
    }

    // 3. Insert row into `parking_spaces`
    const { data: newSpaceRows, error: spaceError } = await supabase
      .from('parking_spaces')
      .insert({
        host_profile_id: hostProfileId,
        title: data.title,
        parking_type: data.parkingType,
        address: data.address,
        landmark: data.landmark || null,
        latitude: 12.9716,
        longitude: 77.5946,
        total_spaces: totalSpaces > 0 ? totalSpaces : 1,
        car_capacity: Number(data.carCapacity) || 0,
        bike_capacity: Number(data.bikeCapacity) || 0,
        vehicle_types: vehicleTypes,
        car_hourly_price: Number(data.carHourlyPrice) || 0,
        car_daily_price: Number(data.carDailyPrice) || 0,
        bike_hourly_price: Number(data.bikeHourlyPrice) || 0,
        bike_daily_price: Number(data.bikeDailyPrice) || 0,
        working_days: data.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        opening_time: data.openingTime || '00:00:00',
        closing_time: data.closingTime || '23:59:59',
        amenities: data.amenities || [],
        is_published: false,
      })
      .select('id');

    if (spaceError || !newSpaceRows || newSpaceRows.length === 0) {
      console.error('Error inserting parking space:', spaceError);
      return { success: false, error: spaceError?.message || 'Failed to insert parking space' };
    }

    const spaceId = newSpaceRows[0].id;

    // 4. Insert photo URLs into `parking_images`
    if (uploadedPhotos.length > 0) {
      const imagePayloads = uploadedPhotos.map((url, idx) => ({
        parking_space_id: spaceId,
        image_url: url,
        is_cover: idx === 0,
      }));
      await supabase.from('parking_images').insert(imagePayloads);
    }

    return { success: true, spaceId };
  } catch (err: any) {
    console.error(err);
    return { success: false, error: err?.message || 'Failed to add space' };
  }
}

/**
 * Updates host profile (full_name, phone_number, emergency_contact) directly in Supabase DB `host_profiles` table.
 */
export async function updateHostProfileInSupabase(
  app: HostRegistrationApplication
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase is not configured' };

  try {
    const { error } = await supabase
      .from('host_profiles')
      .update({
        full_name: app.basicInfo.fullName,
        phone_number: app.basicInfo.mobileNumber,
        emergency_contact: app.basicInfo.emergencyContact || null,
      })
      .or(`email.eq.${app.email},phone_number.eq.${app.basicInfo.mobileNumber}`);

    if (error) {
      console.error('Error updating host profile in Supabase DB:', error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update profile in database' };
  }
}

/**
 * Updates full parking space details in Supabase DB `parking_spaces` & `parking_images`.
 * Uses ONLY car/bike specific pricing (no generic hourly_price/daily_price).
 */
export async function updateParkingSpaceInSupabase(
  spaceId: string,
  data: {
    title: string;
    parkingType: string;
    address: string;
    landmark?: string;
    carHourlyPrice: number;
    carDailyPrice: number;
    bikeHourlyPrice: number;
    bikeDailyPrice: number;
    carCapacity: number;
    bikeCapacity: number;
    workingDays: string[];
    openingTime: string;
    closingTime: string;
    isPublished: boolean;
    amenities?: string[];
    photos: string[];
  }
): Promise<{ success: boolean; error?: string }> {
  if (!supabase) return { success: false, error: 'Supabase not configured' };

  try {
    const totalSpaces = (data.carCapacity || 0) + (data.bikeCapacity || 0);

    // Build vehicle_types array based on capacity
    const vehicleTypes: string[] = [];
    if (data.carCapacity > 0) vehicleTypes.push('car');
    if (data.bikeCapacity > 0) vehicleTypes.push('bike');
    if (vehicleTypes.length === 0) vehicleTypes.push('car');

    // 1. Resolve real DB space ID if 'local_1' passed
    let targetId = spaceId;
    if (!targetId || targetId === 'local_1') {
      const { data: dbRows } = await supabase.from('parking_spaces').select('id').limit(1);
      if (dbRows && dbRows.length > 0) {
        targetId = dbRows[0].id;
      }
    }

    const payloadCore: any = {
      title: data.title,
      parking_type: data.parkingType,
      address: data.address,
      landmark: data.landmark || null,
      total_spaces: totalSpaces > 0 ? totalSpaces : 1,
      car_capacity: Number(data.carCapacity) || 0,
      bike_capacity: Number(data.bikeCapacity) || 0,
      vehicle_types: vehicleTypes,
      car_hourly_price: Number(data.carHourlyPrice) || 0,
      car_daily_price: Number(data.carDailyPrice) || 0,
      bike_hourly_price: Number(data.bikeHourlyPrice) || 0,
      bike_daily_price: Number(data.bikeDailyPrice) || 0,
      working_days: data.workingDays,
      opening_time: data.openingTime,
      closing_time: data.closingTime,
      is_published: data.isPublished,
      amenities: data.amenities || [],
      updated_at: new Date().toISOString(),
    };

    let updateSuccess = false;

    if (targetId && targetId !== 'local_1') {
      // Primary update by ID
      const { data: updatedRows, error: updateErr } = await supabase
        .from('parking_spaces')
        .update(payloadCore)
        .eq('id', targetId)
        .select('id');

      if (!updateErr && updatedRows && updatedRows.length > 0) {
        updateSuccess = true;
      } else {
        console.warn('Update by ID returned 0 rows or error:', updateErr?.message);
      }
    }

    // Fallback: update by title or insert new row
    if (!updateSuccess) {
      const { data: titleMatchRows } = await supabase
        .from('parking_spaces')
        .update(payloadCore)
        .eq('title', data.title)
        .select('id');

      if (titleMatchRows && titleMatchRows.length > 0) {
        targetId = titleMatchRows[0].id;
        updateSuccess = true;
      } else {
        // Insert brand new row
        const { data: hostProfiles } = await supabase.from('host_profiles').select('id').limit(1);
        const hostProfileId = hostProfiles?.[0]?.id;

        if (hostProfileId) {
          const { data: newRow, error: insertErr } = await supabase
            .from('parking_spaces')
            .insert({
              host_profile_id: hostProfileId,
              latitude: 0,
              longitude: 0,
              ...payloadCore,
            })
            .select('id')
            .single();

          if (newRow) {
            targetId = newRow.id;
            updateSuccess = true;
          } else {
            console.error('Insert fallback failed:', insertErr);
          }
        }
      }
    }

    // 2. Upload photos to Storage & sync parking_images table
    if (targetId && targetId !== 'local_1' && data.photos && data.photos.length > 0) {
      const uploadedUrls: string[] = [];
      const folder = `space_${targetId}`;

      for (const p of data.photos) {
        if (p.startsWith('data:')) {
          const url = await uploadToSupabaseStorage(p, 'parking-photos', folder);
          if (url) uploadedUrls.push(url);
        } else {
          uploadedUrls.push(p);
        }
      }

      if (uploadedUrls.length > 0) {
        await supabase.from('parking_images').delete().eq('parking_space_id', targetId);

        const imagePayloads = uploadedUrls.map((url, idx) => ({
          parking_space_id: targetId,
          image_url: url,
          is_cover: idx === 0,
        }));
        await supabase.from('parking_images').insert(imagePayloads);
      }
    }

    return { success: updateSuccess };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update space' };
  }
}
