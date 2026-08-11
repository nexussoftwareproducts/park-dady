export type VerificationStatus = 'draft' | 'submitted' | 'pending_review' | 'approved' | 'rejected';
export type GovernmentIdType = 'aadhaar' | 'driving_licence' | 'passport' | 'voter_id';
export type ParkingType = 'open' | 'covered' | 'garage' | 'basement';
export type VehicleOption = 'bike' | 'car' | 'suv';

export interface HostBasicInfo {
  fullName: string;
  mobileNumber: string;
  city: string;
  emergencyContact?: string;
  termsAccepted: boolean;
}

export interface HostKycInfo {
  idType: GovernmentIdType;
  idNumber?: string;
  frontImageUrl: string;
  backImageUrl?: string;
  selfieUrl?: string;
}

export interface FirstParkingInfo {
  name: string;
  parkingType: ParkingType;
  address: string;
  landmark?: string;
  lat: number;
  lng: number;
  totalSpaces: number;
  vehicleTypes: VehicleOption[];
  amenities: {
    cctv: boolean;
    securityGuard: boolean;
    coveredParking: boolean;
    evCharging: boolean;
    lighting: boolean;
    wheelchairAccessible: boolean;
  };
  pricing: {
    hourly: number;
    daily?: number;
    monthly?: number;
  };
  schedule: {
    workingDays: string[];
    openingTime: string;
    closingTime: string;
  };
  images: {
    coverUrl: string;
    galleryUrls: string[];
  };
}

export interface HostRegistrationApplication {
  id: string;
  userId: string;
  email: string;
  basicInfo: HostBasicInfo;
  kyc: HostKycInfo;
  firstParking: FirstParkingInfo;
  status: VerificationStatus;
  rejectionReason?: string;
  submittedAt?: string;
  reviewedAt?: string;
  updatedAt?: string;
}
