import { Amenity, ParkingSpot } from '@/features/shared/types/parking';

export type VehicleType = 'sedan' | 'suv' | 'hatchback' | 'ev' | 'bike';

export interface Vehicle {
  id: string;
  name: string; // e.g. "My Tesla Model 3"
  licensePlate: string;
  type: VehicleType;
  isDefault: boolean;
}

export type BookingStatus = 'active' | 'completed' | 'cancelled' | 'upcoming' | 'checked_in';

export interface UserBooking {
  id: string;
  ticketCode: string;
  spot: ParkingSpot;
  vehicle: Vehicle;
  startTime: string; // ISO date
  endTime: string;   // ISO date
  totalAmount: number;
  status: BookingStatus;
  bayAssignment: string; // e.g. "Slot B-42"
  addOns?: {
    carWash?: boolean;
    evFastCharge?: boolean;
    valet?: boolean;
  };
}

export interface UserSearchFilter {
  query: string;
  minPrice: number;
  maxPrice: number;
  amenities: Amenity[];
  vehicleType?: VehicleType;
  sortBy: 'distance' | 'price' | 'rating';
}

export interface UserProfile {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  avatarUrl?: string;
  lat?: number;
  lng?: number;
  address?: string;
  locationGranted: boolean;
  notificationsGranted?: boolean;
  isProfileComplete: boolean;
}


