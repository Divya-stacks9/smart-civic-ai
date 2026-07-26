import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LocateFixed, Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Fix default marker icon for bundlers.
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.mergeOptions({ icon: defaultIcon });

interface LocationPickerProps {
  latitude: number | null;
  longitude: number | null;
  onChange: (lat: number, lng: number) => void;
}

const DEFAULT_CENTER: [number, number] = [40.7128, -74.006];
const DEFAULT_ZOOM = 13;

function ClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function Recenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, Math.max(map.getZoom(), 15), { animate: true });
  }, [center, map]);
  return null;
}

export function LocationPicker({ latitude, longitude, onChange }: LocationPickerProps) {
  const hasCoords = latitude !== null && longitude !== null;
  const center: [number, number] = hasCoords ? [latitude!, longitude!] : DEFAULT_CENTER;
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const markerRef = useRef<L.Marker>(null);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
      },
      (err) => {
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Please enable it in your browser settings.'
            : 'Unable to retrieve your location.'
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleDragEnd = () => {
    const marker = markerRef.current;
    if (marker) {
      const { lat, lng } = marker.getLatLng();
      onChange(lat, lng);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4 text-blue-500" />
          {hasCoords ? (
            <span className="font-mono text-xs">
              {latitude!.toFixed(5)}, {longitude!.toFixed(5)}
            </span>
          ) : (
            <span>Click the map or use your location to set coordinates.</span>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleUseLocation}
          disabled={locating}
          aria-label="Use current location"
        >
          {locating ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
          ) : (
            <LocateFixed className="mr-1.5 h-4 w-4" />
          )}
          Use current location
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/60">
        <MapContainer
          center={center}
          zoom={DEFAULT_ZOOM}
          scrollWheelZoom
          className="h-72 w-full"
          aria-label="Interactive map for selecting a location"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {hasCoords && (
            <Marker
              ref={markerRef}
              position={center}
              draggable
              eventHandlers={{ dragend: handleDragEnd }}
            />
          )}
          <ClickHandler onClick={onChange} />
          <Recenter center={center} />
        </MapContainer>
      </div>

      {geoError && <p className="text-xs text-destructive">{geoError}</p>}
      <p className="text-xs text-muted-foreground">
        Tip: click anywhere on the map to place a marker, or drag the marker to fine-tune the location.
      </p>
    </div>
  );
}
