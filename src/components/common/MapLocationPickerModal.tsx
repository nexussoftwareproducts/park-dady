'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Locate, Search, Check, ArrowLeft, Loader2 } from 'lucide-react';

interface MapLocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (location: { address: string; landmark?: string; lat: number; lng: number }) => void;
  initialAddress?: string;
}

export const MapLocationPickerModal: React.FC<MapLocationPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation,
  initialAddress = '',
}) => {
  const [searchQuery, setSearchQuery] = useState(initialAddress);
  const [address, setAddress] = useState(initialAddress || 'Vijaya Nagar, Bengaluru, Karnataka, India');
  const [landmark, setLandmark] = useState('');
  const [lat, setLat] = useState(12.9716);
  const [lng, setLng] = useState(77.5946);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [mapEngine, setMapEngine] = useState<'google' | 'leaflet'>('google');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const googleMapRef = useRef<any>(null);
  const googleMarkerRef = useRef<any>(null);
  const leafletMapRef = useRef<any>(null);
  const leafletMarkerRef = useRef<any>(null);

  useEffect(() => {
    if (initialAddress) {
      setAddress(initialAddress);
      setSearchQuery(initialAddress);
    }
  }, [initialAddress]);

  // Load Google Maps OR Leaflet interactive map
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    const initGoogleMap = () => {
      const google = (window as any).google;
      if (!google || !google.maps || !mapContainerRef.current || !isMounted) return false;

      setMapEngine('google');

      const center = { lat, lng };

      if (!googleMapRef.current) {
        const map = new google.maps.Map(mapContainerRef.current, {
          center,
          zoom: 16,
          mapTypeControl: false,
          streetViewControl: false,
        });
        googleMapRef.current = map;

        const marker = new google.maps.Marker({
          position: center,
          map,
          draggable: true,
          animation: google.maps.Animation.DROP,
        });
        googleMarkerRef.current = marker;

        const geocodeLocation = (cLat: number, cLng: number) => {
          setLat(cLat);
          setLng(cLng);
          const geocoder = new google.maps.Geocoder();
          geocoder.geocode({ location: { lat: cLat, lng: cLng } }, (results: any, status: any) => {
            if (status === 'OK' && results?.[0]) {
              const formatted = results[0].formatted_address;
              setAddress(formatted);
              setSearchQuery(formatted);
              const mainPoint = results[0].address_components?.[1]?.long_name || results[0].address_components?.[0]?.long_name;
              if (mainPoint) setLandmark(`Near ${mainPoint}`);
            }
          });
        };

        // Map Click Event
        map.addListener('click', (e: any) => {
          const cLat = e.latLng.lat();
          const cLng = e.latLng.lng();
          marker.setPosition({ lat: cLat, lng: cLng });
          geocodeLocation(cLat, cLng);
        });

        // Marker Drag Event
        marker.addListener('dragend', (e: any) => {
          const cLat = e.latLng.lat();
          const cLng = e.latLng.lng();
          geocodeLocation(cLat, cLng);
        });
      } else {
        googleMapRef.current.setCenter(center);
        if (googleMarkerRef.current) {
          googleMarkerRef.current.setPosition(center);
        }
      }
      return true;
    };

    const initLeafletMap = async () => {
      setMapEngine('leaflet');
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      if (!(window as any).L) {
        await new Promise<void>((resolve) => {
          const script = document.createElement('script');
          script.id = 'leaflet-js';
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.onload = () => resolve();
          document.body.appendChild(script);
        });
      }

      const L = (window as any).L;
      if (!L || !mapContainerRef.current || !isMounted) return;

      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!leafletMapRef.current) {
        const map = L.map(mapContainerRef.current).setView([lat, lng], 16);
        leafletMapRef.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
        }).addTo(map);

        const marker = L.marker([lat, lng], { draggable: true }).addTo(map);
        leafletMarkerRef.current = marker;

        const updateLocation = async (nLat: number, nLng: number) => {
          setLat(nLat);
          setLng(nLng);
          try {
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${nLat}&lon=${nLng}`);
            const data = await res.json();
            if (data && data.display_name) {
              setAddress(data.display_name);
              setSearchQuery(data.display_name);
              const road = (data.address?.suburb || data.address?.neighbourhood || data.address?.road || '').trim();
              if (road) setLandmark(`Near ${road}`);
            }
          } catch (e) {}
        };

        map.on('click', (e: any) => {
          marker.setLatLng([e.latlng.lat, e.latlng.lng]);
          updateLocation(e.latlng.lat, e.latlng.lng);
        });

        marker.on('dragend', (e: any) => {
          const pos = e.target.getLatLng();
          updateLocation(pos.lat, pos.lng);
        });
      } else {
        leafletMapRef.current.setView([lat, lng], 16);
        if (leafletMarkerRef.current) {
          leafletMarkerRef.current.setLatLng([lat, lng]);
        }
      }
    };

    if (apiKey) {
      if ((window as any).google && (window as any).google.maps) {
        initGoogleMap();
      } else {
        const scriptId = 'google-maps-script-picker';
        let script = document.getElementById(scriptId) as HTMLScriptElement;
        if (!script) {
          script = document.createElement('script');
          script.id = scriptId;
          script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
          script.async = true;
          script.onload = () => {
            if (isMounted) initGoogleMap();
          };
          script.onerror = () => {
            initLeafletMap();
          };
          document.body.appendChild(script);
        }
      }
    } else {
      initLeafletMap();
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, lat, lng]);

  if (!isOpen) return null;

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by browser');
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const cLat = pos.coords.latitude;
        const cLng = pos.coords.longitude;
        setLat(cLat);
        setLng(cLng);

        if (googleMapRef.current) {
          googleMapRef.current.setCenter({ lat: cLat, lng: cLng });
          googleMarkerRef.current?.setPosition({ lat: cLat, lng: cLng });
        }
        if (leafletMapRef.current) {
          leafletMapRef.current.setView([cLat, cLng], 17);
          leafletMarkerRef.current?.setLatLng([cLat, cLng]);
        }

        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${cLat}&lon=${cLng}`);
          const data = await res.json();
          if (data && data.display_name) {
            setAddress(data.display_name);
            setSearchQuery(data.display_name);
            const road = (data.address?.suburb || data.address?.neighbourhood || data.address?.road || '').trim();
            if (road) setLandmark(`Near ${road}`);
          }
        } catch (e) {}
        setLoading(false);
      },
      (err) => {
        console.warn(err);
        setLoading(false);
      },
      { timeout: 10000 }
    );
  };

  const handleSearchPlace = async (queryToSearch?: string) => {
    const q = queryToSearch || searchQuery;
    if (!q.trim()) return;
    setSearchLoading(true);

    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`);
      const data = await res.json();

      if (data && data.length > 0) {
        const first = data[0];
        const cLat = parseFloat(first.lat);
        const cLng = parseFloat(first.lon);
        setLat(cLat);
        setLng(cLng);
        setAddress(first.display_name);

        if (googleMapRef.current) {
          googleMapRef.current.setCenter({ lat: cLat, lng: cLng });
          googleMarkerRef.current?.setPosition({ lat: cLat, lng: cLng });
        }
        if (leafletMapRef.current) {
          leafletMapRef.current.setView([cLat, cLng], 16);
          leafletMarkerRef.current?.setLatLng([cLat, cLng]);
        }

        const name = (first.name || q).split(',')[0];
        setLandmark(`Near ${name}`);
      } else {
        alert('Location not found. Please try searching another area.');
      }
    } catch (err) {
      console.warn(err);
    }
    setSearchLoading(false);
  };

  const handleConfirm = () => {
    onSelectLocation({
      address: address.trim(),
      landmark: landmark.trim() || undefined,
      lat,
      lng,
    });
    onClose();
  };

  const popularAreas = ['Vijaya Nagar', 'MG Road', 'Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield', 'Rajajinagar'];

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col max-w-md mx-auto min-h-screen overflow-y-auto p-4 md:p-6 space-y-4 font-[Inter,system-ui,sans-serif] animate-fadeIn pb-24">
      {/* 1. TOP HEADER */}
      <div className="flex items-center justify-between border-b border-gray-200/80 pb-3 sticky top-0 bg-gray-50/95 backdrop-blur-md z-30">
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-full bg-white border border-gray-200 shadow-2xs flex items-center justify-center text-gray-700 hover:bg-gray-100 active:scale-95 transition-all"
          title="Back to Space Form"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
        </button>

        <h2 className="text-base font-extrabold text-gray-900 tracking-tight">Pick Location on Map</h2>

        <button
          type="button"
          onClick={handleConfirm}
          className="px-3.5 py-1.5 rounded-full bg-yellow-400 hover:bg-yellow-500 text-gray-950 text-xs font-extrabold shadow-sm active:scale-95 transition-all flex items-center gap-1"
        >
          <Check className="w-3.5 h-3.5 stroke-[3]" />
          <span>Save</span>
        </button>
      </div>

      {/* 2. GPS CURRENT LOCATION BUTTON */}
      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={loading}
        className="w-full py-3.5 px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-200/80 text-xs font-extrabold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-2xs"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
            <span>Fetching GPS Location...</span>
          </>
        ) : (
          <>
            <Locate className="w-4 h-4 text-amber-600" />
            <span>Use My GPS Current Location</span>
          </>
        )}
      </button>

      {/* 3. ADDRESS SEARCH BAR */}
      <div className="space-y-2 text-left">
        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Search Area or Landmark</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearchPlace())}
              placeholder="e.g. Vijaya Nagar, Bengaluru"
              className="w-full bg-white border border-gray-200 text-gray-900 text-xs font-semibold rounded-2xl pl-9 pr-3 py-3 focus:outline-none focus:ring-2 focus:ring-yellow-400/80 shadow-2xs"
            />
          </div>
          <button
            type="button"
            onClick={() => handleSearchPlace()}
            disabled={searchLoading}
            className="px-4 py-3 bg-gray-950 hover:bg-gray-800 text-white rounded-2xl text-xs font-bold transition-all shrink-0 active:scale-95"
          >
            {searchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Search'}
          </button>
        </div>

        {/* Quick Area Chips */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {popularAreas.map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => {
                setSearchQuery(`${area}, Bengaluru`);
                handleSearchPlace(`${area}, Bengaluru`);
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-[10px] font-bold text-gray-700 hover:bg-yellow-400 hover:border-yellow-400 transition-all shadow-2xs"
            >
              📍 {area}
            </button>
          ))}
        </div>
      </div>

      {/* 4. GOOGLE MAP INTERACTIVE CANVAS */}
      <div className="space-y-1 text-left">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            {mapEngine === 'google' ? 'Google Map (Click/Drag Pin)' : 'Interactive Map (Click/Drag Pin)'}
          </label>
          <span className="text-[9px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/60">
            Tap map to select
          </span>
        </div>
        <div
          ref={mapContainerRef}
          className="w-full h-64 rounded-3xl overflow-hidden border border-gray-200 shadow-sm z-0 relative bg-gray-100"
        />
      </div>

      {/* 5. SELECTED LOCATION SUMMARY CARD */}
      <div className="p-4 rounded-3xl bg-white border border-gray-100 space-y-1 text-left shadow-2xs">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Selected Address</span>
        <p className="text-xs font-extrabold text-gray-900 leading-relaxed">{address}</p>
        {landmark && <p className="text-[11px] font-semibold text-amber-700">📍 {landmark}</p>}
        <p className="text-[10px] font-medium text-gray-400 pt-0.5">Coordinates: {lat.toFixed(5)}, {lng.toFixed(5)}</p>
      </div>

      {/* 6. STICKY BOTTOM SAVE ACTION BAR */}
      <div className="sticky bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 p-4 max-w-md mx-auto shadow-lg rounded-t-3xl mt-auto">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="py-3.5 px-4 rounded-2xl bg-gray-100 text-gray-700 text-xs font-bold hover:bg-gray-200 active:scale-95 transition-all text-center"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="py-3.5 px-4 rounded-2xl bg-yellow-400 hover:bg-yellow-500 text-gray-950 text-xs font-extrabold shadow-sm active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Save Location</span>
          </button>
        </div>
      </div>
    </div>
  );
};
