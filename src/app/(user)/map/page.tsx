'use client';

import React, { useState, useEffect } from 'react';
import { MapView } from '@/features/shared/components/MapView';
import { BookingModal } from '@/features/user/components/BookingModal';
import { useUserLocation } from '@/features/user/hooks/useUserLocation';
import { ParkingSpot, Amenity } from '@/features/shared/types/parking';
import { Vehicle, UserBooking } from '@/features/user/types/user';
import { supabase } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';

const INITIAL_VEHICLES: Vehicle[] = [
  { id: 'v1', name: 'My Primary Car', licensePlate: 'KA-01-MJ-4321', type: 'sedan', isDefault: true },
  { id: 'v2', name: 'Secondary SUV', licensePlate: 'KA-05-NB-9876', type: 'suv', isDefault: false },
];

export default function MapPage() {
  const { location: userGpsLocation, requestRealLocation } = useUserLocation();
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSpotId, setSelectedSpotId] = useState<string | undefined>(undefined);
  const [bookingSpot, setBookingSpot] = useState<ParkingSpot | null>(null);

  // Auto request real GPS coordinates on mount
  useEffect(() => {
    requestRealLocation().catch((err) => {
      console.warn('GPS location request in MapPage fallback:', err);
    });
  }, [requestRealLocation]);

  const userLocationObj = {
    lat: userGpsLocation?.lat || 12.9716,
    lng: userGpsLocation?.lng || 77.5946,
    address: userGpsLocation?.address || 'Vijaya Nagar II Stage, Bengaluru',
  };

  // Fetch live published parking spaces from Supabase
  useEffect(() => {
    async function fetchSpots() {
      setIsLoading(true);
      try {
        if (supabase) {
          const { data, error } = await supabase
            .from('parking_spaces')
            .select('*');

          if (error) {
            console.error('Error fetching parking spaces for map:', error);
            setSpots([]);
          } else if (data && data.length > 0) {
            // Filter live published & active spaces
            const activeData = data.filter((item: any) => {
              const isPub = item.is_published;
              const isAct = item.is_active;
              const status = (item.status || '').toLowerCase();
              if (isPub === false || isAct === false) return false;
              if (status === 'under_review' || status === 'rejected' || status === 'pending') return false;
              return true;
            });

            const currentLat = userLocationObj.lat;
            const currentLng = userLocationObj.lng;

            // Fetch matching image URLs from public.parking_images relational table
            const spaceIds = activeData.map((s: any) => s.id).filter(Boolean);
            let imagesMap: Record<string, string[]> = {};

            if (spaceIds.length > 0) {
              const { data: imgData } = await supabase
                .from('parking_images')
                .select('parking_space_id, image_url')
                .in('parking_space_id', spaceIds);

              if (imgData && imgData.length > 0) {
                imgData.forEach((row: any) => {
                  if (row.parking_space_id && row.image_url) {
                    if (!imagesMap[row.parking_space_id]) {
                      imagesMap[row.parking_space_id] = [];
                    }
                    imagesMap[row.parking_space_id].push(row.image_url);
                  }
                });
              }
            }

            const mappedSpots: ParkingSpot[] = activeData.map((item: any, idx: number) => {
              const parseCoord = (val: any) => {
                if (val === null || val === undefined || val === '') return null;
                const num = Number(val);
                return isNaN(num) || num === 0 ? null : num;
              };

              const dbLat = parseCoord(item.latitude) ?? parseCoord(item.lat);
              const dbLng = parseCoord(item.longitude) ?? parseCoord(item.lng);

              // Use DB coordinates or generate relative offsets around user GPS
              const spotLat = dbLat ?? (currentLat + (idx * 0.003 - 0.004));
              const spotLng = dbLng ?? (currentLng + (idx * 0.004 - 0.003));

              const rate = Number(item.hourly_rate || item.price_per_hour || item.car_hourly_price || item.price || 40);

              // Resolve images from public.parking_images table, item.images array, and single image fields
              const dbImages: string[] = imagesMap[item.id] || [];

              if (Array.isArray(item.images)) {
                item.images.forEach((img: any) => {
                  if (typeof img === 'string' && img.startsWith('http')) {
                    dbImages.push(img);
                  }
                });
              }
              if (item.image_url && typeof item.image_url === 'string') dbImages.push(item.image_url);
              if (item.cover_image && typeof item.cover_image === 'string') dbImages.push(item.cover_image);

              const finalImages = dbImages.length > 0
                ? Array.from(new Set(dbImages))
                : ['https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80'];

              return {
                id: item.id || `spot_${idx}`,
                title: item.title || item.name || item.address || `Verified Parking Space #${idx + 1}`,
                description: item.description || 'Secure hourly parking space',
                hostId: item.host_id || 'host-1',
                hostName: item.host_name || 'Verified Host',
                pricePerHour: rate,
                hourlyRate: rate,
                dailyRate: rate * 8,
                monthlyRate: rate * 160,
                totalSlots: Number(item.total_spots || item.total_spaces || 10),
                availableSlots: Number(item.available_spots || item.available_spaces || 5),
                location: {
                  address: item.address || item.landmark || 'Bengaluru',
                  city: item.city || 'Bengaluru',
                  lat: spotLat,
                  lng: spotLng,
                },
                images: finalImages,
                amenities: Array.isArray(item.amenities) ? (item.amenities as Amenity[]) : ['cctv_security', 'twenty_four_seven'],
                rating: Number(item.rating || 4.9),
                totalReviews: Number(item.reviews_count || item.total_reviews || 12),
                isInstantBooking: true,
              };
            });

            // Sort spots by proximity to user current GPS location (closest spot first)
            mappedSpots.sort((a, b) => {
              const distA = Math.hypot(a.location.lat - currentLat, a.location.lng - currentLng);
              const distB = Math.hypot(b.location.lat - currentLat, b.location.lng - currentLng);
              return distA - distB;
            });

            setSpots(mappedSpots);
            if (mappedSpots.length > 0 && !selectedSpotId) {
              setSelectedSpotId(mappedSpots[0].id);
            }
          } else {
            setSpots([]);
          }
        }
      } catch (err) {
        console.error('Failed to load map spots:', err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchSpots();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userGpsLocation?.lat, userGpsLocation?.lng]);

  const handleBookingSuccess = (booking: UserBooking) => {
    setBookingSpot(null);
    alert(`Booking successful! Ticket Code: ${booking.ticketCode}`);
  };

  if (isLoading) {
    return (
      <div className="w-screen h-screen bg-white flex flex-col items-center justify-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <Loader2 className="w-9 h-9 animate-spin text-amber-500 mb-2 stroke-[2.5]" />
        <p className="text-xs font-black text-zinc-800">Fetching Current Location & Spots...</p>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden relative bg-white">
      <MapView
        spots={spots}
        selectedSpotId={selectedSpotId}
        onSelectSpot={(spot) => setSelectedSpotId(spot.id)}
        onBookSpot={(spot) => setBookingSpot(spot)}
        userLocation={userLocationObj}
        isFullPage={true}
      />

      {/* Booking Modal */}
      {bookingSpot && (
        <BookingModal
          spot={bookingSpot}
          vehicles={INITIAL_VEHICLES}
          onClose={() => setBookingSpot(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
