export type Amenity = 
  | 'ev_charging'
  | 'valet'
  | 'covered'
  | 'cctv_security'
  | 'twenty_four_seven'
  | 'accessible'
  | 'car_wash';

export interface Location {
  address: string;
  city: string;
  lat: number;
  lng: number;
}

export interface ParkingSpot {
  id: string;
  title: string;
  description: string;
  hostId: string;
  hostName: string;
  hourlyRate: number;
  dailyRate: number;
  monthlyRate: number;
  location: Location;
  rating: number;
  totalReviews: number;
  totalSlots: number;
  availableSlots: number;
  amenities: Amenity[];
  images: string[];
  spotLevelInfo?: string; // e.g. "Basement Level 2, Row B"
  isInstantBooking: boolean;
  openingTime?: string; // e.g. "08:00:00"
  closingTime?: string; // e.g. "22:00:00"
}
