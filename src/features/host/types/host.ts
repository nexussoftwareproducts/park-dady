import { Amenity, ParkingSpot } from '@/features/shared/types/parking';

export interface HostSpot extends ParkingSpot {
  isActive: boolean;
  activeBookingsCount: number;
  totalEarnings: number;
  monthlyRevenue: number;
  availableHours: string; // e.g. "24/7" or "08:00 AM - 10:00 PM"
}

export interface EarningStat {
  period: string; // e.g. "Mon", "Tue", "Jul 2026"
  revenue: number;
  bookings: number;
}

export interface ScanTicketResult {
  valid: boolean;
  ticketCode: string;
  driverName?: string;
  licensePlate?: string;
  bayAssignment?: string;
  entryTime?: string;
  exitTime?: string;
  message: string;
}
