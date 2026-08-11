'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HostRegistrationApplication, GovernmentIdType, ParkingType, VehicleOption } from '@/features/host/types/onboarding';
import { CheckCircle2, User, Phone, ArrowRight, ArrowLeft, Building2, Upload, FileText, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

export const HostOnboardingWizard = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // Form State
  const [fullName, setFullName] = useState('Alex Mercer');
  const [mobileNumber, setMobileNumber] = useState('+91 98765 43210');
  const [emergencyContact, setEmergencyContact] = useState('+91 91234 56789');
  const [city, setCity] = useState('Metro City');
  const [termsAccepted, setTermsAccepted] = useState(true);

  // KYC State
  const [idType, setIdType] = useState<GovernmentIdType>('aadhaar');
  const [idNumber, setIdNumber] = useState('ABCD-1234-EFGH');
  const [frontImageUrl, setFrontImageUrl] = useState('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80');
  const [backImageUrl, setBackImageUrl] = useState('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80');
  const [selfieUrl, setSelfieUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');

  // Parking Info State
  const [parkingName, setParkingName] = useState('Skyline Private Driveway & EV Hub');
  const [parkingType, setParkingType] = useState<ParkingType>('covered');
  const [address, setAddress] = useState('742 Financial District Boulevard');
  const [landmark, setLandmark] = useState('Opposite Tech Tower Gate 2');
  const [totalSpaces, setTotalSpaces] = useState(3);
  const [vehicleTypes, setVehicleTypes] = useState<VehicleOption[]>(['car', 'suv', 'bike']);

  // Amenities State
  const [amenities, setAmenities] = useState({
    cctv: true,
    securityGuard: true,
    coveredParking: true,
    evCharging: true,
    lighting: true,
    wheelchairAccessible: false,
  });

  // Pricing State
  const [hourlyPrice, setHourlyPrice] = useState(5.50);
  const [dailyPrice, setDailyPrice] = useState(32.00);
  const [monthlyPrice, setMonthlyPrice] = useState(260.00);

  // Schedule State
  const [workingDays, setWorkingDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [openingTime, setOpeningTime] = useState('06:00');
  const [closingTime, setClosingTime] = useState('23:00');

  // Photos State
  const [coverUrl, setCoverUrl] = useState('https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=800&q=80');
  const [galleryUrls, setGalleryUrls] = useState([
    'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&w=800&q=80',
  ]);

  const steps = [
    { num: 1, title: 'Basic Info' },
    { num: 2, title: 'Identity KYC' },
    { num: 3, title: 'Contact' },
    { num: 4, title: 'Parking Info' },
    { num: 5, title: 'Amenities' },
    { num: 6, title: 'Pricing' },
    { num: 7, title: 'Schedule' },
    { num: 8, title: 'Photos' },
    { num: 9, title: 'Review & Publish' },
  ];

  const handleNext = () => {
    if (currentStep < 9) setCurrentStep(currentStep + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handlePublishDirectly = () => {
    const application: HostRegistrationApplication = {
      id: `host-app-${Date.now()}`,
      userId: 'user-google-101',
      email: 'alex.mercer@gmail.com',
      basicInfo: { fullName, mobileNumber, city, emergencyContact, termsAccepted },
      kyc: { idType, idNumber, frontImageUrl, backImageUrl, selfieUrl },
      firstParking: {
        name: parkingName,
        parkingType,
        address,
        landmark,
        lat: 37.78825,
        lng: -122.4324,
        totalSpaces,
        vehicleTypes,
        amenities,
        pricing: { hourly: hourlyPrice, daily: dailyPrice, monthly: monthlyPrice },
        schedule: { workingDays, openingTime, closingTime },
        images: { coverUrl, galleryUrls },
      },
      status: 'approved', // Directly Approved & Published!
      submittedAt: new Date().toISOString(),
      reviewedAt: new Date().toISOString(),
    };

    localStorage.setItem('parkdady_current_host_app', JSON.stringify(application));
    
    // Add to active parking spots in local storage so drivers can see it
    const activeSpots = JSON.parse(localStorage.getItem('parkdady_published_spots') || '[]');
    const newSpot = {
      id: `spot-${Date.now()}`,
      title: parkingName,
      description: `${parkingType.toUpperCase()} parking space at ${address}`,
      location: {
        address,
        city,
        lat: 37.78825,
        lng: -122.4324,
      },
      hourlyRate: hourlyPrice,
      totalSlots: totalSpaces,
      availableSlots: totalSpaces,
      rating: 4.9,
      spotLevelInfo: 'Level 1 — Private Bay',
      amenities: Object.keys(amenities).filter((k) => amenities[k as keyof typeof amenities]),
      photos: [coverUrl, ...galleryUrls],
    };
    localStorage.setItem('parkdady_published_spots', JSON.stringify([newSpot, ...activeSpots]));

    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    router.push('/dashboard');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Progress Indicator */}
      <div className="bg-white border border-zinc-200 p-4 rounded-3xl shadow-sm">
        <div className="flex items-center justify-between mb-3 px-2">
          <span className="text-xs font-black text-zinc-950 uppercase tracking-widest">
            Step {currentStep} of 9 — {steps[currentStep - 1].title}
          </span>
          <span className="text-xs font-mono text-zinc-500 font-bold">
            {Math.round((currentStep / 9) * 100)}%
          </span>
        </div>

        <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden">
          <div
            style={{ width: `${(currentStep / 9) * 100}%` }}
            className="h-full bg-zinc-950 transition-all duration-300"
          />
        </div>
      </div>

      {/* Main Wizard Form Container */}
      <div className="bg-white border border-zinc-200 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6 animate-fadeIn">
        {/* STEP 1 */}
        {currentStep === 1 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 1 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Basic Information</h2>
              <p className="text-xs text-zinc-500">Google Account Pre-filled details</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-900">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1 focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-900">Mobile Number</label>
                <input
                  type="text"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1 focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-900">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1 focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="w-4 h-4 accent-zinc-950 rounded"
                />
                <label htmlFor="terms" className="text-xs text-zinc-600 cursor-pointer">
                  I agree to the Park Dady <strong className="text-zinc-950">Host Terms & Conditions</strong>.
                </label>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: KYC */}
        {currentStep === 2 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 2 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Identity Verification</h2>
              <p className="text-xs text-zinc-500">Government photo ID details</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-900 mb-1.5 block">Select ID Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'aadhaar', label: 'Aadhaar' },
                    { id: 'driving_licence', label: 'Driving Licence' },
                    { id: 'passport', label: 'Passport' },
                    { id: 'voter_id', label: 'Voter ID' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIdType(item.id as GovernmentIdType)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        idType === item.id
                          ? 'bg-zinc-950 border-zinc-950 text-white shadow-sm'
                          : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-900">ID Document Number</label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1 focus:outline-none focus:border-zinc-950 font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs font-bold text-zinc-900 block mb-1">ID Front Image</span>
                  <img src={frontImageUrl} alt="Front ID" className="w-full h-28 object-cover rounded-xl border border-zinc-200" />
                </div>
                <div>
                  <span className="text-xs font-bold text-zinc-900 block mb-1">ID Back Image</span>
                  <img src={backImageUrl} alt="Back ID" className="w-full h-28 object-cover rounded-xl border border-zinc-200" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {currentStep === 3 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 3 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Contact Details</h2>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-900">Mobile Number</label>
                <input
                  type="text"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-900">Emergency Contact</label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PARKING INFO */}
        {currentStep === 4 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 4 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">First Parking Space Details</h2>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-900">Parking Title</label>
                <input
                  type="text"
                  value={parkingName}
                  onChange={(e) => setParkingName(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-900">Street Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: AMENITIES */}
        {currentStep === 5 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 5 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Select Amenities</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'cctv', label: '24/7 CCTV' },
                { key: 'securityGuard', label: 'Security Guard' },
                { key: 'coveredParking', label: 'Covered Parking' },
                { key: 'evCharging', label: 'EV Charging' },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => setAmenities({ ...amenities, [item.key]: !amenities[item.key as keyof typeof amenities] })}
                  className={`p-3 rounded-xl border cursor-pointer flex items-center justify-between ${
                    amenities[item.key as keyof typeof amenities] ? 'bg-zinc-950 text-white' : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                  }`}
                >
                  <span className="text-xs font-bold">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 6: PRICING */}
        {currentStep === 6 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 6 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Pricing Setup</h2>
            </div>
            <div>
              <label className="text-xs font-bold text-zinc-900">Hourly Price ($)</label>
              <input
                type="number"
                step="0.50"
                value={hourlyPrice}
                onChange={(e) => setHourlyPrice(parseFloat(e.target.value) || 0)}
                className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-sm font-black rounded-xl px-3.5 py-3 mt-1"
              />
            </div>
          </div>
        )}

        {/* STEP 7: SCHEDULE */}
        {currentStep === 7 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 7 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Availability Hours</h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-900">Opening Time</label>
                <input
                  type="time"
                  value={openingTime}
                  onChange={(e) => setOpeningTime(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-900">Closing Time</label>
                <input
                  type="time"
                  value={closingTime}
                  onChange={(e) => setClosingTime(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 text-zinc-950 text-xs rounded-xl px-3.5 py-3 mt-1"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: PHOTOS */}
        {currentStep === 8 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 8 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Parking Photos</h2>
            </div>
            <img src={coverUrl} alt="Cover" className="w-full h-44 object-cover rounded-2xl border border-zinc-200" />
          </div>
        )}

        {/* STEP 9: REVIEW & PUBLISH DIRECTLY */}
        {currentStep === 9 && (
          <div className="space-y-5">
            <div className="border-b border-zinc-100 pb-4">
              <span className="text-[10px] uppercase font-bold text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                Step 9 of 9
              </span>
              <h2 className="text-xl font-black text-zinc-950 mt-1">Review & Instantly Publish Space</h2>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200 text-xs space-y-2 text-zinc-950">
              <div>Host Name: <strong>{fullName}</strong></div>
              <div>ID Type: <strong className="uppercase">{idType}</strong></div>
              <div>Parking Name: <strong>{parkingName}</strong></div>
              <div>Hourly Price: <strong>${hourlyPrice.toFixed(2)}/h</strong></div>
            </div>

            <button
              onClick={handlePublishDirectly}
              className="w-full py-4 rounded-2xl bg-zinc-950 hover:bg-zinc-800 text-white font-black text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Building2 className="w-4 h-4" />
              <span>Publish Parking Space & Launch Workspace</span>
            </button>
          </div>
        )}

        {/* Navigation Control Buttons */}
        {currentStep < 9 && (
          <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
            <button
              onClick={handlePrev}
              disabled={currentStep === 1}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-bold text-zinc-700 disabled:opacity-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>

            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold shadow-sm"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
