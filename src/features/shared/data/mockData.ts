import { ParkingSpot } from '@/features/shared/types/parking';
import { UserBooking, Vehicle } from '@/features/user/types/user';
import { HostSpot, EarningStat } from '@/features/host/types/host';

// Clean initial data structures (Ready for real user input & Supabase integration)
export const INITIAL_SPOTS: ParkingSpot[] = [];
export const INITIAL_VEHICLES: Vehicle[] = [];
export const INITIAL_BOOKINGS: UserBooking[] = [];
export const INITIAL_HOST_SPOTS: HostSpot[] = [];
export const HOST_EARNINGS_STATS: EarningStat[] = [];
