// FIX: Removed the triple-slash directive for google.maps types as it was causing a "Cannot find type definition file" error.
// The component now uses `any` for Google Maps objects as a workaround.

import React, { useEffect, useRef, useState } from 'react';

interface StreetViewUploaderProps {
  onImageSelected: (file: File) => void;
  onClose: () => void;
}

const API_KEY = process.env.GOOGLE_MAPS_API_KEY;

export const StreetViewUploader: React.FC<StreetViewUploaderProps> = ({ onImageSelected, onClose }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const panoramaRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // FIX: Use `any` type for panorama state because `google.maps.StreetViewPanorama` type is not available.
  const [panorama, setPanorama] = useState<any | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isStreetViewAvailable, setIsStreetViewAvailable] = useState(true);

  useEffect(() => {
    // FIX: Access the Google Maps API through `(window as any).google` because the global `google` object is not typed.
    const google = (window as any).google;
    if (!API_KEY || typeof google === 'undefined' || !mapRef.current || !panoramaRef.current || !searchInputRef.current) {
      return;
    }

    const initialLocation = { lat: 40.7291, lng: -73.9965 }; // Default to NYC

    const map = new google.maps.Map(mapRef.current!, {
      center: initialLocation,
      zoom: 14,
      streetViewControl: false,
    });

    const sv = new google.maps.StreetViewService();

    const panoramaInstance = new google.maps.StreetViewPanorama(panoramaRef.current!, {
      position: initialLocation,
      pov: { heading: 34, pitch: 10 },
      zoom: 1,
      addressControl: false,
      showRoadLabels: false,
    });
    
    map.setStreetView(panoramaInstance);
    setPanorama(panoramaInstance);

    const autocomplete = new google.maps.places.Autocomplete(searchInputRef.current!);
    autocomplete.bindTo('bounds', map);

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (!place.geometry || !place.geometry.location) {
        setError("No details available for input: '" + place.name + "'");
        return;
      }

      sv.getPanorama({ location: place.geometry.location, radius: 50 }, (data: any, status: any) => {
          if (status === google.maps.StreetViewStatus.OK) {
              setIsStreetViewAvailable(true);
              panoramaInstance.setPano(data!.location!.pano!);
              panoramaInstance.setPov({ heading: 0, pitch: 0, zoom: 1 });
              map.setCenter(place.geometry.location);
              setError(null);
          } else {
              setIsStreetViewAvailable(false);
              setError("Street View is not available for this location.");
          }
      });
    });

    panoramaInstance.addListener('pano_changed', () => {
      const panoId = panoramaInstance.getPano();
      if(panoId) {
        sv.getPanoramaById(panoId, (data: any, status: any) => {
          if(status === 'OK' && data?.location?.latLng) {
            map.setCenter(data.location.latLng);
            setIsStreetViewAvailable(true);
          }
        })
      }
    });

  }, []);

  const handleCapture = async () => {
    if (!panorama) return;
    setIsCapturing(true);
    setError(null);

    try {
      const pano = panorama.getPano();
      if (!pano) {
        throw new Error("Could not find a valid Street View panorama.");
      }
      const pov = panorama.getPov();
      const imageUrl = `https://maps.googleapis.com/maps/api/streetview?size=1920x1080&pano=${pano}&heading=${pov.heading}&pitch=${pov.pitch}&fov=90&key=${API_KEY}`;
      
      const response = await fetch(imageUrl);
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Street View API Error:", errorText);
        throw new Error(`Failed to fetch Street View image. Status: ${response.status}`);
      }

      const blob = await response.blob();
      const file = new File([blob], "street-view-house.jpg", { type: "image/jpeg" });

      onImageSelected(file);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred while capturing the image.");
    } finally {
      setIsCapturing(false);
    }
  };
  
  if (!API_KEY) {
    return (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 p-8 rounded-lg shadow-xl text-center max-w-md">
                <h2 className="text-xl font-bold text-white mb-4">Configuration Needed</h2>
                <p className="text-gray-300 mb-6">
                    To use the Street View feature, a Google Maps API key is required. <br/>
                    Please ensure the `GOOGLE_MAPS_API_KEY` environment variable is set.
                </p>
                <button
                    onClick={onClose}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
                >
                    Close
                </button>
            </div>
        </div>
    );
  }

  // FIX: Check for the `google` object on `window` by casting to `any`.
  if (typeof (window as any).google === 'undefined') {
    return (
      <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-gray-800 p-8 rounded-lg shadow-xl text-center">
            <div className="w-12 h-12 border-4 border-t-cyan-400 border-gray-600 rounded-full animate-spin mx-auto mb-4"></div>
            <h2 className="text-xl font-bold text-white">Loading Google Maps...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-sm z-50 flex flex-col p-4 sm:p-8" aria-modal="true" role="dialog">
      <div className="relative w-full max-w-7xl mx-auto flex flex-col bg-gray-800 border border-gray-700 rounded-xl shadow-2xl flex-grow">
        <div className="flex items-center justify-between p-4 border-b border-gray-700 flex-shrink-0">
          <h2 className="text-lg font-semibold text-white">Import from Google Street View</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none" aria-label="Close">&times;</button>
        </div>
        
        <div className="p-4 bg-gray-900/50 flex-shrink-0">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Enter an address or place..."
            className="w-full p-3 text-sm text-white bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
          />
        </div>

        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-px bg-gray-700 overflow-hidden">
            <div ref={panoramaRef} className="w-full h-full min-h-[30vh] relative bg-black">
              {!isStreetViewAvailable && (
                <div className="absolute inset-0 bg-black/70 flex items-center justify-center text-white text-lg font-semibold p-4 text-center">
                  Street View Not Available Here
                </div>
              )}
            </div>
            <div ref={mapRef} className="w-full h-full min-h-[30vh] hidden md:block bg-gray-900" />
        </div>
        
        <div className="flex items-center justify-end p-4 border-t border-gray-700 gap-4 flex-shrink-0">
          {error && <p className="text-red-400 text-sm mr-auto max-w-xs truncate">{error}</p>}
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleCapture}
            disabled={isCapturing || !isStreetViewAvailable}
            className="px-5 py-2 bg-cyan-600 text-white text-sm font-medium rounded-md hover:bg-cyan-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {isCapturing && <div className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin mr-2"></div>}
            {isCapturing ? 'Capturing...' : 'Use This Image'}
          </button>
        </div>
      </div>
    </div>
  );
};
