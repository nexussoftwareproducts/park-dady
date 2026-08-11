'use client';

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { GoogleMap, useJsApiLoader, OverlayView } from '@react-google-maps/api';
import { ParkingSpot } from '@/features/shared/types/parking';
import { Inbox, Plus, Minus, LocateFixed, Maximize2, Minimize2, MapPin, List, ChevronDown } from 'lucide-react';
import { MapSearchHeader } from '@/features/user/components/MapSearchHeader';
import { MapSpotCarousel } from '@/features/user/components/MapSpotCarousel';

interface MapViewProps {
  spots: ParkingSpot[];
  selectedSpotId?: string;
  onSelectSpot: (spot: ParkingSpot) => void;
  onBookSpot?: (spot: ParkingSpot) => void;
  userLocation?: {
    lat: number;
    lng: number;
    address: string;
  };
  isFullPage?: boolean;
  onToggleFullscreen?: (isFull: boolean) => void;
}

// Vector Teardrop Map Pin SVG Icon (Clean White/Amber design without heavy black borders)
function ParkingPinIcon({ isSelected = false }: { isSelected?: boolean }) {
  return (
    <svg
      width="34"
      height="42"
      viewBox="0 0 36 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-sm transition-all duration-200"
    >
      {/* Outer Teardrop Pin Path */}
      <path
        d="M18 0C8.05888 0 0 8.05888 0 18C0 28.5 14 41.5 17.15 43.42C17.68 43.74 18.32 43.74 18.85 43.42C22 41.5 36 28.5 36 18C36 8.05888 27.9411 0 18 0Z"
        fill={isSelected ? '#18181b' : '#facc15'}
        stroke={isSelected ? '#facc15' : '#18181b'}
        strokeWidth="2"
      />
      {/* Inner White Circle */}
      <circle
        cx="18"
        cy="17"
        r="10.5"
        fill={isSelected ? '#facc15' : '#ffffff'}
        stroke="#18181b"
        strokeWidth="1.5"
      />
      {/* Center 'P' Parking Symbol */}
      <text
        x="18"
        y="21.5"
        textAnchor="middle"
        fill="#18181b"
        fontSize="13"
        fontWeight="900"
        fontFamily="var(--font-noto-sans), sans-serif"
      >
        P
      </text>
    </svg>
  );
}

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

const mapOptions: google.maps.MapOptions = {
  disableDefaultUI: true,
  zoomControl: false,
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  styles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'simplified' }],
    },
    {
      featureType: 'transit',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }],
    },
  ],
};

export function MapView({
  spots,
  selectedSpotId,
  onSelectSpot,
  onBookSpot,
  userLocation,
  isFullPage = false,
  onToggleFullscreen,
}: MapViewProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isMaximized, setIsMaximized] = useState(isFullPage);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCards, setShowCards] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(14);

  const defaultCenter = {
    lat: userLocation?.lat || 12.9716,
    lng: userLocation?.lng || 77.5946,
  };

  const onLoad = useCallback((mapInstance: google.maps.Map) => {
    setMap(mapInstance);
  }, []);

  const onUnmount = useCallback(() => {
    setMap(null);
  }, []);

  // Listen to Google Maps zoom_changed event to scale map pins dynamically with map zoom
  useEffect(() => {
    if (!map) return;
    const updateZoom = () => {
      setZoomLevel(map.getZoom() || 14);
    };
    updateZoom();
    const listener = map.addListener('zoom_changed', updateZoom);
    return () => {
      google.maps.event.removeListener(listener);
    };
  }, [map]);

  // Dynamic pin scaling based on map zoom level (shrinks on zoom-out, expands on zoom-in)
  const pinScale = useMemo(() => {
    if (zoomLevel <= 10) return 0.55;
    if (zoomLevel === 11) return 0.65;
    if (zoomLevel === 12) return 0.75;
    if (zoomLevel === 13) return 0.88;
    if (zoomLevel === 14) return 1.0;
    if (zoomLevel === 15) return 1.15;
    if (zoomLevel === 16) return 1.3;
    return 1.45;
  }, [zoomLevel]);

  // Filter and sort spots by proximity to user current GPS location (closest spot first)
  const filteredSpots = useMemo(() => {
    let list = spots;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = spots.filter(
        (spot) =>
          spot.title.toLowerCase().includes(q) ||
          spot.location.address.toLowerCase().includes(q) ||
          spot.location.city.toLowerCase().includes(q)
      );
    }

    if (userLocation?.lat && userLocation?.lng) {
      return [...list].sort((a, b) => {
        const distA = Math.hypot(
          (a.location?.lat || 0) - userLocation.lat,
          (a.location?.lng || 0) - userLocation.lng
        );
        const distB = Math.hypot(
          (b.location?.lat || 0) - userLocation.lat,
          (b.location?.lng || 0) - userLocation.lng
        );
        return distA - distB;
      });
    }

    return list;
  }, [spots, searchQuery, userLocation?.lat, userLocation?.lng]);

  // Open cards when a pin is explicitly selected
  useEffect(() => {
    if (selectedSpotId) {
      setShowCards(true);
    }
  }, [selectedSpotId]);

  // Handle map canvas resize and global event when switching fullscreen mode
  useEffect(() => {
    if (onToggleFullscreen) {
      onToggleFullscreen(isMaximized);
    }
    window.dispatchEvent(
      new CustomEvent('parkdady-map-fullscreen', { detail: { isFullscreen: isMaximized } })
    );

    if (map) {
      const timer = setTimeout(() => {
        google.maps.event.trigger(map, 'resize');
        if (selectedSpotId) {
          const spot = spots.find((s) => s.id === selectedSpotId);
          if (spot?.location) {
            map.panTo({ lat: spot.location.lat, lng: spot.location.lng });
          }
        } else if (userLocation?.lat && userLocation?.lng) {
          map.panTo({ lat: userLocation.lat, lng: userLocation.lng });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isMaximized, map, selectedSpotId, spots, userLocation?.lat, userLocation?.lng, onToggleFullscreen]);

  // Handle Escape key to minimize map
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMaximized && !isFullPage) {
        setIsMaximized(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMaximized, isFullPage]);

  // Auto-fit bounds on load to frame user location & all nearby parking spots
  useEffect(() => {
    if (map && spots.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      let hasValidCoords = false;

      if (userLocation?.lat && userLocation?.lng) {
        bounds.extend({ lat: userLocation.lat, lng: userLocation.lng });
        hasValidCoords = true;
      }

      spots.forEach((spot) => {
        if (spot.location?.lat && spot.location?.lng) {
          bounds.extend({ lat: spot.location.lat, lng: spot.location.lng });
          hasValidCoords = true;
        }
      });

      if (hasValidCoords && !selectedSpotId) {
        map.fitBounds(bounds, { top: 80, bottom: 160, left: 40, right: 40 });
      }
    }
  }, [map, spots, userLocation?.lat, userLocation?.lng, selectedSpotId]);

  useEffect(() => {
    if (map && selectedSpotId) {
      const spot = spots.find((s) => s.id === selectedSpotId);
      if (spot && spot.location) {
        map.panTo({ lat: spot.location.lat, lng: spot.location.lng });
        map.setZoom(16);
      }
    }
  }, [map, selectedSpotId, spots]);

  const handleZoomIn = () => {
    if (map) map.setZoom((map.getZoom() || 14) + 1);
  };

  const handleZoomOut = () => {
    if (map) map.setZoom((map.getZoom() || 14) - 1);
  };

  const handleRecenter = () => {
    if (map && userLocation?.lat && userLocation?.lng) {
      map.panTo({ lat: userLocation.lat, lng: userLocation.lng });
      map.setZoom(15);
    }
  };

  const toggleMaximize = () => {
    setIsMaximized((prev) => !prev);
  };

  if (loadError) {
    return (
      <div className="h-[350px] sm:h-[420px] rounded-3xl bg-amber-50 border border-amber-200/80 p-6 flex flex-col items-center justify-center text-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <Inbox className="w-10 h-10 text-amber-500 mb-2" />
        <p className="text-sm font-extrabold text-amber-900">Google Maps Error</p>
        <p className="text-xs font-semibold text-amber-700/80 mt-1 max-w-xs">
          Could not load Google Maps. Please check your API key or connection.
        </p>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="h-[350px] sm:h-[420px] rounded-3xl bg-zinc-100 flex flex-col items-center justify-center text-center font-[var(--font-noto-sans),Inter,sans-serif]">
        <div className="w-8 h-8 border-3 border-amber-400 border-t-transparent rounded-full animate-spin mb-2" />
        <p className="text-xs font-black text-zinc-600">Loading Google Maps...</p>
      </div>
    );
  }

  return (
    <div
      className={
        isMaximized
          ? 'fixed inset-0 z-[1000] w-screen h-screen bg-white flex flex-col font-[var(--font-noto-sans),Inter,sans-serif]'
          : 'relative w-full h-[360px] sm:h-[430px] rounded-3xl overflow-hidden border border-zinc-200/80 shadow-md font-[var(--font-noto-sans),Inter,sans-serif] transition-all duration-300'
      }
    >
      {/* Airbnb-style Floating White Top Search Bar (When Maximized) */}
      {isMaximized && (
        <MapSearchHeader
          searchQuery={searchQuery}
          onSearchChange={(q) => setSearchQuery(q)}
          onClearSearch={() => setSearchQuery('')}
          spotCount={filteredSpots.length}
          onMinimize={toggleMaximize}
          currentAddress={userLocation?.address}
        />
      )}

      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={defaultCenter}
        zoom={14}
        options={mapOptions}
        onLoad={onLoad}
        onUnmount={onUnmount}
      >
        {/* User Current Location Marker (MapPin on Concentric Ground Rings) */}
        {userLocation?.lat && userLocation?.lng && (
          <OverlayView
            position={{ lat: userLocation.lat, lng: userLocation.lng }}
            mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
          >
            <div className="relative flex flex-col items-center justify-center -translate-x-1/2 -translate-y-full pointer-events-none z-30 font-[var(--font-noto-sans),Inter,sans-serif]">
              <div className="relative z-20 drop-shadow-md">
                <MapPin className="w-10 h-10 text-zinc-950 fill-yellow-400 stroke-[2.5]" />
              </div>
              <div className="relative -mt-2.5 flex items-center justify-center z-10">
                <div className="w-11 h-3.5 rounded-[100%] border-2 border-zinc-950 bg-yellow-400/40 animate-ping" />
                <div className="absolute w-8 h-2.5 rounded-[100%] border-2 border-zinc-950 bg-zinc-950/20" />
              </div>
              <div className="mt-1 whitespace-nowrap bg-zinc-950 text-white font-black text-[9px] px-2 py-0.5 rounded-full border border-yellow-400 shadow-md">
                Your Location
              </div>
            </div>
          </OverlayView>
        )}

        {/* Parking Spot Map Pins (Dynamically Scaled Based on Map Zoom Level) */}
        {filteredSpots.map((spot) => {
          const isSelected = spot.id === selectedSpotId;
          const spotLat = spot.location?.lat || 0;
          const spotLng = spot.location?.lng || 0;

          if (!spotLat || !spotLng) return null;

          const spotRate = spot.hourlyRate || 40;
          const effectiveScale = pinScale * (isSelected ? 1.15 : 1);

          return (
            <OverlayView
              key={spot.id}
              position={{ lat: spotLat, lng: spotLng }}
              mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
            >
              <div
                onClick={() => {
                  onSelectSpot(spot);
                  setShowCards(true);
                }}
                className={`cursor-pointer transition-transform duration-200 flex flex-col items-center group origin-bottom ${
                  isSelected ? 'z-40' : 'z-20'
                }`}
                style={{
                  transform: `translate(-50%, -100%) scale(${effectiveScale})`,
                }}
              >
                {/* Floating Clean Price Tag Badge on Top */}
                <div
                  className={`px-2.5 py-0.5 rounded-full font-black text-[11px] border whitespace-nowrap mb-0.5 transition-colors ${
                    isSelected
                      ? 'bg-zinc-900 text-amber-400 border-amber-400 ring-2 ring-amber-400/30'
                      : 'bg-white text-zinc-900 border-zinc-300 shadow-sm group-hover:bg-amber-400 group-hover:border-zinc-900'
                  }`}
                >
                  ₹{spotRate}
                </div>

                {/* Vector SVG Teardrop Pin */}
                <ParkingPinIcon isSelected={isSelected} />
              </div>
            </OverlayView>
          );
        })}
      </GoogleMap>

      {/* Floating White Map Control Action Buttons */}
      <div
        className={`absolute right-4 z-20 flex flex-col gap-2 transition-all ${
          isMaximized && showCards ? 'bottom-36 sm:bottom-40' : 'bottom-4'
        }`}
      >
        <button
          onClick={handleRecenter}
          className="w-10 h-10 rounded-2xl bg-white/95 backdrop-blur-md text-zinc-950 hover:bg-yellow-400 border border-zinc-200/90 shadow-lg flex items-center justify-center transition-all cursor-pointer active:scale-95"
          title="Recenter GPS"
        >
          <LocateFixed className="w-5 h-5 stroke-[2.5]" />
        </button>

        <div className="flex flex-col bg-white/95 backdrop-blur-md rounded-2xl border border-zinc-200/90 shadow-lg overflow-hidden">
          <button
            onClick={handleZoomIn}
            className="w-10 h-10 text-zinc-950 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer active:scale-95 border-b border-zinc-100"
            title="Zoom In"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
          <button
            onClick={handleZoomOut}
            className="w-10 h-10 text-zinc-950 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
            title="Zoom Out"
          >
            <Minus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {!isFullPage && (
          <button
            onClick={toggleMaximize}
            className="w-10 h-10 rounded-2xl bg-yellow-400 text-zinc-950 hover:bg-yellow-500 border border-zinc-950/20 shadow-lg flex items-center justify-center transition-all cursor-pointer active:scale-95"
            title={isMaximized ? 'Minimize Map' : 'Full Screen Map'}
          >
            {isMaximized ? (
              <Minimize2 className="w-5 h-5 stroke-[2.5]" />
            ) : (
              <Maximize2 className="w-5 h-5 stroke-[2.5]" />
            )}
          </button>
        )}
      </div>

      {/* Floating "Show Spots" Button when cards are hidden */}
      {isMaximized && !showCards && filteredSpots.length > 0 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 font-[var(--font-noto-sans),Inter,sans-serif]">
          <button
            onClick={() => setShowCards(true)}
            className="px-4 py-2.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white font-black text-xs flex items-center gap-2 shadow-2xl border border-zinc-800 active:scale-95 transition-all cursor-pointer"
          >
            <List className="w-4 h-4 text-amber-400 stroke-[2.5]" />
            <span>Show Parking Spots ({filteredSpots.length})</span>
          </button>
        </div>
      )}

      {/* Map Bottom Gradient White Balance & Cards Carousel (When Maximized & showCards is true) */}
      {isMaximized && showCards && (
        <>
          <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-white/95 via-white/40 to-transparent pointer-events-none z-20" />

          {/* Floating "Hide Cards" Toggle Pill */}
          <div className="absolute bottom-[116px] sm:bottom-[120px] left-1/2 -translate-x-1/2 z-30 font-[var(--font-noto-sans),Inter,sans-serif]">
            <button
              onClick={() => setShowCards(false)}
              className="px-3 py-1 rounded-full bg-zinc-950/90 text-white font-bold text-[10px] flex items-center gap-1 shadow-lg border border-zinc-700 backdrop-blur-md hover:bg-zinc-900 active:scale-95 transition-all cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5 text-amber-400 stroke-[2.5]" />
              <span>Hide Cards</span>
            </button>
          </div>

          <MapSpotCarousel
            spots={filteredSpots}
            selectedSpotId={selectedSpotId}
            onSelectSpot={onSelectSpot}
            onBookSpot={(spot) => {
              if (onBookSpot) onBookSpot(spot);
            }}
            userLocation={userLocation}
          />
        </>
      )}
    </div>
  );
}
