'use client';

import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';
import 'leaflet-defaulticon-compatibility';
import { useEffect, useState } from 'react';

type LocationStat = {
  location: string;
  totalCases: number;
  diseases: { name: string; count: number }[];
};

type MapViewProps = {
  data: LocationStat[];
};

export default function MapView({ data }: MapViewProps) {
  const [markers, setMarkers] = useState<(LocationStat & { lat: number, lon: number })[]>([]);
  const [loadingGeo, setLoadingGeo] = useState(false);

  useEffect(() => {
    const geocode = async () => {
      setLoadingGeo(true);
      const results = [];
      for (const item of data) {
        if (!item.location || item.location === 'Unknown') continue;
        
        try {
          const cacheKey = `geo_${item.location.toLowerCase()}`;
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            results.push({ ...item, ...JSON.parse(cached) });
            continue;
          }
          
          await new Promise(r => setTimeout(r, 600)); // Respect Nominatim rate limit
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(item.location)}`);
          if (res.ok) {
            const geoData = await res.json();
            if (geoData && geoData.length > 0) {
              const coords = { lat: parseFloat(geoData[0].lat), lon: parseFloat(geoData[0].lon) };
              sessionStorage.setItem(cacheKey, JSON.stringify(coords));
              results.push({ ...item, ...coords });
            }
          }
        } catch (e) {
          console.error("Geocoding failed for", item.location);
        }
      }
      setMarkers(results);
      setLoadingGeo(false);
    };

    if (data.length > 0) {
      geocode();
    } else {
        setMarkers([]);
    }
  }, [data]);

  const getMarkerColor = (cases: number) => {
    if (cases >= 50) return '#ef4444'; // Red
    if (cases >= 10) return '#eab308'; // Yellow
    return '#22c55e'; // Green
  };

  return (
    <div className="relative w-full h-[600px] rounded-2xl overflow-hidden shadow-sm border border-slate-200 z-0">
      {loadingGeo && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] bg-white rounded-full px-4 py-2 shadow-md text-sm font-medium text-slate-700 flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600"></div>
          Mapping locations...
        </div>
      )}
      <MapContainer center={[20.5937, 78.9629]} zoom={4} className="w-full h-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />
        {markers.map((marker, idx) => (
          <CircleMarker
            key={idx}
            center={[marker.lat, marker.lon]}
            radius={Math.max(12, Math.min(marker.totalCases * 2, 40))}
            pathOptions={{
              color: getMarkerColor(marker.totalCases),
              fillColor: getMarkerColor(marker.totalCases),
              fillOpacity: 0.6,
              weight: 2
            }}
          >
            <Popup className="rounded-xl">
              <div className="p-1 min-w-[200px]">
                <h4 className="font-bold text-lg border-b pb-2 mb-2 text-slate-800">{marker.location}</h4>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm text-slate-500 font-medium">Total Cases</span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{marker.totalCases}</span>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Top Diseases</p>
                <div className="space-y-1.5">
                  {marker.diseases.slice(0, 3).map((d, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="font-medium text-slate-700 truncate max-w-[130px]" title={d.name}>{d.name}</span>
                      <span className="text-slate-500">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
