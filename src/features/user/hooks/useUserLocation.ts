import { useState, useCallback, useRef, useEffect } from 'react';

export interface LocationData {
  lat: number;
  lng: number;
  address: string;
}

const SESSION_KEY = 'parkdady_last_location';

function getCachedLocation(): LocationData | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = sessionStorage.getItem(SESSION_KEY);
    if (cached) return JSON.parse(cached);
  } catch { /* ignore */ }
  return null;
}

function cacheLocation(loc: LocationData) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(loc));
  } catch { /* ignore */ }
}

// ─── Reverse Geocoding (Google → Nominatim fallback) ──────────────
async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  let address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

  // 1. Try Google Maps Geocoding API
  if (apiKey && apiKey !== 'undefined') {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${apiKey}`
      );
      if (res.ok) {
        const gData = await res.json();
        if (gData.status === 'OK' && gData.results?.length > 0) {
          const result = gData.results[0];
          const components = result.address_components || [];
          const sublocality = components.find((c: any) =>
            c.types.includes('sublocality') || c.types.includes('sublocality_level_1') || c.types.includes('neighborhood')
          )?.long_name;
          const locality = components.find((c: any) =>
            c.types.includes('locality')
          )?.long_name;

          if (sublocality && locality) {
            address = `${sublocality}, ${locality}`;
          } else if (locality) {
            address = locality;
          } else if (result.formatted_address) {
            address = result.formatted_address.split(',').slice(0, 2).join(', ').trim();
          }
        } else {
          console.warn('Google Geocoding:', gData.status, gData.error_message);
        }
      }
    } catch (gErr) {
      console.warn('Google Geocoding failed:', gErr);
    }
  }

  // 2. Fallback to Nominatim if Google didn't resolve
  if (address.includes(lat.toFixed(4))) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
        { headers: { 'Accept-Language': 'en-US,en;q=0.9' } }
      );
      if (response.ok) {
        const data = await response.json();
        const addr = data.address || {};
        const neighborhood =
          addr.suburb || addr.neighbourhood || addr.residential ||
          addr.subdistrict || addr.city_district;
        const city = addr.city || addr.town || addr.county || addr.state;

        if (neighborhood && city) {
          address = `${neighborhood}, ${city}`;
        } else if (city) {
          address = city;
        } else if (data.display_name) {
          address = data.display_name.split(',').slice(0, 2).join(', ').trim();
        }
      }
    } catch (err) {
      console.warn('Nominatim fallback failed:', err);
    }
  }

  return address;
}

// ─── GPS request helper ──────────────────────────────────────────
function requestGPS(highAccuracy: boolean, timeout: number): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: highAccuracy,
      timeout,
      maximumAge: highAccuracy ? 30000 : 300000,
    });
  });
}

// ═══════════════════════════════════════════════════════════════════
// Hook — precise GPS only, no approximate/IP fallback
// ═══════════════════════════════════════════════════════════════════
export function useUserLocation() {
  const [location, setLocation] = useState<LocationData | null>(getCachedLocation);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionState, setPermissionState] = useState<string>('unknown');
  const requestInFlight = useRef(false);

  // Watch permission state changes — auto re-request when user grants
  useEffect(() => {
    let permStatus: PermissionStatus | null = null;

    async function watchPermission() {
      try {
        if (navigator.permissions) {
          permStatus = await navigator.permissions.query({ name: 'geolocation' });
          setPermissionState(permStatus.state);
          permStatus.onchange = () => {
            if (permStatus) {
              setPermissionState(permStatus.state);
              // If user just granted permission (e.g. from browser settings), auto-fetch
              if (permStatus.state === 'granted' && !location) {
                requestRealLocation().catch(() => {});
              }
            }
          };
        }
      } catch { /* ignore */ }
    }

    watchPermission();
    return () => {
      if (permStatus) permStatus.onchange = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Main: precise GPS location only ──────────────────────────────
  const requestRealLocation = useCallback(async (): Promise<LocationData> => {
    if (requestInFlight.current) {
      if (location) return location;
      return new Promise(() => {});
    }

    requestInFlight.current = true;
    setIsLocating(true);
    setError(null);

    try {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        throw { code: -1, message: 'Geolocation not supported by this browser' };
      }

      let position: GeolocationPosition | null = null;

      // Attempt 1: High accuracy (real GPS hardware)
      try {
        position = await requestGPS(true, 15000);
      } catch (gpsErr: any) {
        // If PERMISSION_DENIED (code 1), don't retry — user must enable in settings
        if (gpsErr.code === 1) {
          throw gpsErr;
        }
        // Attempt 2: Low accuracy fallback (WiFi / cell tower triangulation)
        // Still precise enough for nearby parking — just not meter-level
        console.warn('High-accuracy GPS failed, trying network location...');
        try {
          position = await requestGPS(false, 10000);
        } catch (lowErr: any) {
          throw lowErr;
        }
      }

      if (!position) {
        throw { code: 2, message: 'Position unavailable' };
      }

      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const accuracy = position.coords.accuracy; // meters
      console.log(`📍 GPS acquired: ${lat.toFixed(6)}, ${lng.toFixed(6)} (±${Math.round(accuracy)}m)`);

      const address = await reverseGeocode(lat, lng);

      const locData: LocationData = { lat, lng, address };
      setLocation(locData);
      cacheLocation(locData);
      setError(null);
      setIsLocating(false);
      requestInFlight.current = false;
      return locData;

    } catch (err: any) {
      let msg: string;

      switch (err.code) {
        case 1: // PERMISSION_DENIED
          msg = 'Location access denied — tap the 🔒 icon in address bar → allow Location';
          break;
        case 2: // POSITION_UNAVAILABLE
          msg = 'GPS unavailable — check device location services are ON';
          break;
        case 3: // TIMEOUT
          msg = 'GPS timed out — move near a window or open area and retry';
          break;
        default:
          msg = err.message || 'Failed to get location';
      }

      setError(msg);
      setIsLocating(false);
      requestInFlight.current = false;
      throw new Error(msg);
    }
  }, [location]);

  return {
    location,
    isLocating,
    error,
    permissionState,
    requestRealLocation,
  };
}
