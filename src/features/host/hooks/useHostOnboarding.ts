'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { HostRegistrationApplication, GovernmentIdType } from '@/features/host/types/onboarding';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { saveHostRegistrationToSupabase, fetchHostProfileFromSupabase } from '@/lib/supabaseHostService';
import confetti from 'canvas-confetti';

export const useHostOnboarding = () => {
  const [stage, setStage] = useState<'login' | 'onboarding' | 'profile'>('login');
  const [googleUser, setGoogleUser] = useState<{ name: string; email: string; avatar: string } | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginError, setLoginError] = useState('');
  const [step, setStep] = useState(1);

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [city, setCity] = useState('');
  const [idType, setIdType] = useState<GovernmentIdType>('aadhaar');
  const [idNumber, setIdNumber] = useState('');

  const [frontImageUrl, setFrontImageUrl] = useState<string>('');
  const [backImageUrl, setBackImageUrl] = useState<string>('');
  const [selfieUrl, setSelfieUrl] = useState<string>('');

  const [parkingName, setParkingName] = useState('');
  const [parkingType, setParkingType] = useState<'open' | 'covered' | 'garage' | 'basement'>('open');
  const [mapLocation, setMapLocation] = useState<{ lat: number; lng: number; address: string }>({
    lat: 20.5937, lng: 78.9629,
    address: '',
  });
  const [parkingPhotos, setParkingPhotos] = useState<string[]>([]);
  const [stepError, setStepError] = useState('');

  // Camera & Refs
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [activeCameraTarget, setActiveCameraTarget] = useState<'selfie' | 'parking'>('selfie');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Google Maps & Search
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const photoFileRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [locating, setLocating] = useState(false);

  const [hostApp, setHostApp] = useState<HostRegistrationApplication | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearFieldError = (field: string) => {
    setFieldErrors(prev => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setStepError('');
  };

  // ── Validation ──
  const validateStep = (s: number): boolean => {
    setStepError('');
    const errors: Record<string, string> = {};

    if (s === 1) {
      if (!fullName.trim()) errors.fullName = 'Full name is required';
      if (!mobileNumber.trim() || mobileNumber.trim().length < 10) errors.mobileNumber = 'Valid 10-digit mobile number required';
      if (!city.trim()) errors.city = 'City is required';
    }
    if (s === 2) {
      if (!idNumber.trim()) errors.idNumber = 'Government ID number is required';
    }
    if (s === 3) {
      if (!frontImageUrl) errors.frontImageUrl = 'Front photo of ID is required';
    }
    if (s === 4) {
      if (!backImageUrl) errors.backImageUrl = 'Back photo of ID is required';
    }
    if (s === 5) {
      if (!selfieUrl) errors.selfieUrl = 'Live selfie photo is required';
    }
    if (s === 6) {
      if (!parkingName.trim()) errors.parkingName = 'Parking space name is required';
      if (parkingPhotos.length === 0) errors.parkingPhotos = 'At least 1 property photo is required';
    }
    if (s === 7) {
      if (!mapLocation.address) errors.mapLocation = 'Please search or select location on map';
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStepError('Please complete the highlighted mandatory fields');
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep(step)) {
      stopCamera();
      setStep(prev => Math.min(8, prev + 1));
    }
  };

  const handlePrevStep = () => {
    setStepError('');
    stopCamera();
    setStep(prev => Math.max(1, prev - 1));
  };

  // ── Auth Init & Persistence ──
  useEffect(() => {
    const initAuth = async () => {
      const savedApp = localStorage.getItem('parkdady_current_host_app');
      if (savedApp) {
        try {
          const parsed: HostRegistrationApplication = JSON.parse(savedApp);
          if (parsed && typeof parsed === 'object') {
            // Verify with Supabase if configured; default to pending_review if not verified approved in DB
            if (parsed.status === 'approved') {
              if (supabase && parsed.email) {
                try {
                  const { data } = await supabase
                    .from('host_profiles')
                    .select('verification_status')
                    .eq('email', parsed.email)
                    .maybeSingle();

                  if (!data || data.verification_status !== 'approved') {
                    parsed.status = 'pending_review';
                    localStorage.setItem('parkdady_current_host_app', JSON.stringify(parsed));
                  }
                } catch {
                  parsed.status = 'pending_review';
                  localStorage.setItem('parkdady_current_host_app', JSON.stringify(parsed));
                }
              } else {
                parsed.status = 'pending_review';
                localStorage.setItem('parkdady_current_host_app', JSON.stringify(parsed));
              }
            }

            setHostApp(parsed);
            if (parsed.status === 'approved' || parsed.status === 'pending_review' || parsed.status === 'submitted') {
              const savedUser = localStorage.getItem('parkdady_google_user');
              if (savedUser) {
                try { setGoogleUser(JSON.parse(savedUser)); } catch {}
              }
              setStage('profile');
              setAuthLoading(false);
              return;
            }
          }
        } catch (err) {
          console.warn('Failed parsing saved host app', err);
          localStorage.removeItem('parkdady_current_host_app');
        }
      }

      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const user = {
            name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Host User',
            email: session.user.email || '',
            avatar: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || '',
          };
          setGoogleUser(user);
          localStorage.setItem('parkdady_google_user', JSON.stringify(user));
          restoreOnboardingDraft(user);
          setStage('onboarding');
          setAuthLoading(false);
          return;
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            if (event === 'SIGNED_IN' && session?.user) {
              const user = {
                name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split('@')[0] || 'Host User',
                email: session.user.email || '',
                avatar: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture || '',
              };
              setGoogleUser(user);
              localStorage.setItem('parkdady_google_user', JSON.stringify(user));
              restoreOnboardingDraft(user);
              setStage('onboarding');
            }
          }
        );
        setAuthLoading(false);
        return () => subscription.unsubscribe();
      }
      setAuthLoading(false);
    };
    initAuth();
  }, []);

  const restoreOnboardingDraft = (user: { name: string; email: string; avatar: string }) => {
    const savedDraft = localStorage.getItem('parkdady_onboarding_draft');
    if (savedDraft) {
      try {
        const d = JSON.parse(savedDraft);
        if (d.step) setStep(d.step);
        if (d.fullName) setFullName(d.fullName); else setFullName(user.name);
        if (d.mobileNumber) setMobileNumber(d.mobileNumber);
        if (d.city) setCity(d.city);
        if (d.idType) setIdType(d.idType);
        if (d.idNumber) setIdNumber(d.idNumber);
        if (d.frontImageUrl) setFrontImageUrl(d.frontImageUrl);
        if (d.backImageUrl) setBackImageUrl(d.backImageUrl);
        if (d.selfieUrl) setSelfieUrl(d.selfieUrl);
        if (d.parkingName) setParkingName(d.parkingName);
        if (d.parkingType) setParkingType(d.parkingType);
        if (d.mapLocation) setMapLocation(d.mapLocation);
        if (d.parkingPhotos) setParkingPhotos(d.parkingPhotos);
      } catch { setFullName(user.name); }
    } else { setFullName(user.name); }
  };

  useEffect(() => {
    if (stage === 'onboarding') {
      try {
        localStorage.setItem('parkdady_onboarding_draft', JSON.stringify({
          step, fullName, mobileNumber, city, idType, idNumber,
          frontImageUrl, backImageUrl, selfieUrl, parkingName, parkingType, mapLocation, parkingPhotos,
        }));
      } catch (err) {
        // QuotaExceededError fallback: save text fields without heavy image data
        try {
          localStorage.setItem('parkdady_onboarding_draft', JSON.stringify({
            step, fullName, mobileNumber, city, idType, idNumber,
            parkingName, parkingType, mapLocation,
          }));
        } catch (e) {
          console.warn('localStorage draft save skipped due to storage limits', e);
        }
      }
    }
  }, [step, fullName, mobileNumber, city, idType, idNumber, frontImageUrl, backImageUrl, selfieUrl, parkingName, parkingType, mapLocation, parkingPhotos, stage]);

  const handleGoogleLogin = async () => {
    setLoginError('');
    if (!isSupabaseConfigured || !supabase) {
      setLoginError('Supabase is not configured. Add keys to .env.local');
      return;
    }
    setAuthLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) { setLoginError(error.message); setAuthLoading(false); }
  };

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    localStorage.removeItem('parkdady_google_user');
    localStorage.removeItem('parkdady_current_host_app');
    localStorage.removeItem('parkdady_onboarding_draft');
    setGoogleUser(null); setHostApp(null); setStage('login'); setStep(1);
    setFullName(''); setMobileNumber(''); setCity(''); setIdType('aadhaar'); setIdNumber('');
    setFrontImageUrl(''); setBackImageUrl(''); setSelfieUrl('');
    setParkingName(''); setParkingPhotos([]);
  };

  // ── Camera & File Logic ──
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, setFn: (u: string) => void) => {
    setStepError('');
    const f = e.target.files?.[0];
    if (f) { const r = new FileReader(); r.onloadend = () => { if (r.result) setFn(r.result as string); }; r.readAsDataURL(f); }
  };

  const handleAddParkingPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStepError('');
    const f = e.target.files?.[0];
    if (f) { const r = new FileReader(); r.onloadend = () => { if (r.result) setParkingPhotos(p => [...p, r.result as string]); }; r.readAsDataURL(f); }
  };

  const startCamera = async (target: 'selfie' | 'parking' = 'selfie') => {
    setActiveCameraTarget(target);
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: target === 'selfie' ? 'user' : 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
    } catch { setIsCameraActive(true); }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    setStepError('');
    let url = '';
    if (videoRef.current && canvasRef.current) {
      const v = videoRef.current, c = canvasRef.current;
      c.width = v.videoWidth || 640; c.height = v.videoHeight || 480;
      const ctx = c.getContext('2d');
      if (ctx) { ctx.drawImage(v, 0, 0, c.width, c.height); url = c.toDataURL('image/jpeg'); }
    }
    if (!url) {
      const fc = document.createElement('canvas'); fc.width = 400; fc.height = 300;
      const ctx = fc.getContext('2d');
      if (ctx) { ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, 400, 300); ctx.fillStyle = '#facc15'; ctx.font = '14px Inter, sans-serif'; ctx.fillText(activeCameraTarget === 'selfie' ? 'Live Selfie Captured' : 'Parking Photo Captured', 80, 150); url = fc.toDataURL('image/jpeg'); }
    }
    if (activeCameraTarget === 'selfie') setSelfieUrl(url); else setParkingPhotos(p => [...p, url]);
    stopCamera();
  };

  // ── Google Maps Logic ──
  const reverseGeocode = (lat: number, lng: number) => {
    if (typeof google === 'undefined' || !google?.maps?.Geocoder) return;
    try {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        const addr = status === 'OK' && results?.[0] ? results[0].formatted_address : `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        setMapLocation({ lat, lng, address: addr });
      });
    } catch (e) { console.warn('Geocode error:', e); }
  };

  const initMap = useCallback(() => {
    if (!mapContainerRef.current || googleMapRef.current) return;
    if (typeof google === 'undefined' || !google?.maps?.Map) return;
    try {
      const map = new google.maps.Map(mapContainerRef.current, {
        center: { lat: mapLocation?.lat || 12.9716, lng: mapLocation?.lng || 77.5946 },
        zoom: 14,
        disableDefaultUI: true,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          { featureType: 'poi', stylers: [{ visibility: 'off' }] },
          { featureType: 'transit', stylers: [{ visibility: 'off' }] },
        ],
        mapId: 'parkdady-map',
      });
      googleMapRef.current = map;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: { lat: mapLocation?.lat || 12.9716, lng: mapLocation?.lng || 77.5946 },
        gmpDraggable: true,
        title: 'Your parking location',
      });
      markerRef.current = marker;

      marker.addListener('dragend', () => {
        const pos = marker.position;
        if (pos) {
          const lat = typeof pos.lat === 'function' ? pos.lat() : pos.lat;
          const lng = typeof pos.lng === 'function' ? pos.lng() : pos.lng;
          reverseGeocode(lat, lng);
        }
      });

      map.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          marker.position = e.latLng;
          reverseGeocode(e.latLng.lat(), e.latLng.lng());
        }
      });

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            map.setCenter(loc);
            marker.position = loc;
            reverseGeocode(loc.lat, loc.lng);
          },
          () => {},
          { enableHighAccuracy: true, timeout: 5000 }
        );
      }
    } catch (err) {
      console.error('Map init error:', err);
    }
  }, []);

  const handleSearchPlace = () => {
    if (!searchQuery.trim() || !googleMapRef.current) return;
    if (typeof google === 'undefined' || !google?.maps?.Geocoder) return;
    try {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: searchQuery }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          const loc = results[0].geometry.location;
          googleMapRef.current?.setCenter(loc);
          googleMapRef.current?.setZoom(16);
          if (markerRef.current) markerRef.current.position = loc;
          setMapLocation({ lat: loc.lat(), lng: loc.lng(), address: results[0].formatted_address });
          setSearchQuery('');
        }
      });
    } catch (e) { console.warn('Search place error:', e); }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (googleMapRef.current) {
          googleMapRef.current.setCenter(loc);
          googleMapRef.current.setZoom(17);
        }
        if (markerRef.current) markerRef.current.position = loc;
        reverseGeocode(loc.lat, loc.lng);
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const initPlacesAutocomplete = () => {
    if (!searchInputRef.current || !googleMapRef.current) return;
    if (typeof google === 'undefined' || !google.maps?.places?.Autocomplete) return;
    try {
      const autocomplete = new google.maps.places.Autocomplete(searchInputRef.current, {
        types: ['geocode', 'establishment'],
        fields: ['geometry', 'formatted_address', 'name'],
      });
      autocomplete.bindTo('bounds', googleMapRef.current);
      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place.geometry?.location) {
          const loc = place.geometry.location;
          googleMapRef.current?.setCenter(loc);
          googleMapRef.current?.setZoom(17);
          if (markerRef.current) markerRef.current.position = loc;
          setMapLocation({ lat: loc.lat(), lng: loc.lng(), address: place.formatted_address || place.name || '' });
          setSearchQuery('');
        }
      });
    } catch (e) { console.error('Autocomplete error:', e); }
  };

  useEffect(() => {
    if (step === 7) {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) return;

      const hasGoogle = typeof google !== 'undefined' && google.maps && google.maps.places;
      if (hasGoogle) {
        initMap();
        setMapLoaded(true);
        setTimeout(initPlacesAutocomplete, 200);
        return;
      }

      const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');
      if (existingScript) {
        existingScript.addEventListener('load', () => {
          initMap();
          setMapLoaded(true);
          setTimeout(initPlacesAutocomplete, 200);
        });
        return;
      }

      const script = document.createElement('script');
      script.id = 'google-maps-script';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=marker,geocoding,places&v=weekly`;
      script.async = true;
      script.defer = true;
      script.onload = () => { initMap(); setMapLoaded(true); setTimeout(initPlacesAutocomplete, 300); };
      document.head.appendChild(script);
    }
  }, [step, mapLoaded, initMap]);

  const handleCompleteRegistration = async () => {
    if (!validateStep(8)) return;
    const app: HostRegistrationApplication = {
      id: `host-${Date.now()}`,
      userId: googleUser?.email || '',
      email: googleUser?.email || '',
      basicInfo: { fullName, mobileNumber, city, emergencyContact: '', termsAccepted: true },
      kyc: { idType, idNumber, frontImageUrl, backImageUrl, selfieUrl },
      firstParking: {
        name: parkingName || 'My Parking Space', parkingType,
        address: mapLocation?.address || '', landmark: '', lat: mapLocation?.lat || 12.9716, lng: mapLocation?.lng || 77.5946,
        totalSpaces: 3, vehicleTypes: ['car'],
        amenities: { cctv: true, securityGuard: true, coveredParking: true, evCharging: true, lighting: true, wheelchairAccessible: false },
        pricing: { hourly: 40, daily: 250, monthly: 3500 },
        schedule: { workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], openingTime: '00:00', closingTime: '23:59' },
        images: { coverUrl: parkingPhotos[0] || '', galleryUrls: parkingPhotos },
      },
      status: 'pending_review',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Safe localStorage save without raw base64 data blobs
    try {
      localStorage.setItem('parkdady_current_host_app', JSON.stringify(app));
    } catch (e) {
      try {
        const lightweightApp = {
          ...app,
          kyc: { ...app.kyc, frontImageUrl: '', backImageUrl: '', selfieUrl: '' },
          firstParking: { ...app.firstParking, photos: [] },
        };
        localStorage.setItem('parkdady_current_host_app', JSON.stringify(lightweightApp));
      } catch (err) {
        console.warn('localStorage save skipped due to quota limits', err);
      }
    }

    localStorage.removeItem('parkdady_onboarding_draft');
    setHostApp(app);
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
    setStage('profile');

    // Persist to Supabase Database and Upload to Storage Buckets
    if (supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUserId = session?.user?.id || googleUser?.email || `user-${Date.now()}`;
      await saveHostRegistrationToSupabase(app, currentUserId);
    }
  };

  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleCheckApprovalStatus = async () => {
    if (!hostApp || !supabase) return;
    setCheckingStatus(true);
    setStatusMessage('');
    try {
      const hostEmail = hostApp.email && hostApp.email.includes('@')
        ? hostApp.email
        : `${hostApp.basicInfo.fullName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'host'}_${hostApp.basicInfo.mobileNumber || Date.now()}@parkdady.com`;

      const { data } = await supabase
        .from('host_profiles')
        .select('verification_status')
        .eq('email', hostEmail)
        .maybeSingle();

      if (data && data.verification_status === 'approved') {
        const updated = { ...hostApp, status: 'approved' as const };
        try {
          localStorage.setItem('parkdady_current_host_app', JSON.stringify(updated));
        } catch {}
        setHostApp(updated);
        confetti({ particleCount: 100, spread: 90, origin: { y: 0.5 } });
        setStatusMessage('🎉 Congratulations! Your host application is APPROVED!');
      } else if (data && data.verification_status === 'rejected') {
        setStatusMessage('⚠️ Application status: Rejected. Please contact support.');
      } else {
        setStatusMessage('⏳ Application is still under review by Park Dady team.');
      }
    } catch (e) {
      console.error(e);
      setStatusMessage('⏳ Application is still under review.');
    } finally {
      setCheckingStatus(false);
    }
  };

  return {
    stage, setStage, googleUser, authLoading, loginError, step, setStep, stepError, setStepError,
    fullName, setFullName, mobileNumber, setMobileNumber, city, setCity,
    idType, setIdType, idNumber, setIdNumber,
    frontImageUrl, setFrontImageUrl, backImageUrl, setBackImageUrl, selfieUrl, setSelfieUrl,
    parkingName, setParkingName, parkingType, setParkingType, mapLocation, setMapLocation,
    parkingPhotos, setParkingPhotos, isCameraActive, activeCameraTarget,
    videoRef, canvasRef, mapContainerRef, searchQuery, setSearchQuery,
    showPhotoMenu, setShowPhotoMenu, photoFileRef, searchInputRef, locating, hostApp,
    fieldErrors, clearFieldError, checkingStatus, statusMessage,
    validateStep, handleNextStep, handlePrevStep, handleGoogleLogin, handleSignOut,
    handleFileUpload, handleAddParkingPhoto, startCamera, stopCamera, capturePhoto,
    useCurrentLocation, handleSearchPlace, handleCompleteRegistration, handleCheckApprovalStatus,
  };
};
