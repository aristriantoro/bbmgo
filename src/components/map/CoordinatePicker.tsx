"use client";

import { useEffect, useRef } from "react";
import type LType from "leaflet";

interface CoordinatePickerProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number) => void;
}

export function CoordinatePicker({
  latitude,
  longitude,
  onChange,
}: CoordinatePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const markerRef = useRef<LType.CircleMarker | null>(null);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const L = (await import("leaflet")).default;
      if (!mounted || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: [latitude || -5.4295, longitude || 105.261],
        zoom: 13,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      const marker = L.circleMarker([latitude, longitude], {
        radius: 9,
        fillColor: "#E31E24",
        color: "#FFFFFF",
        weight: 3,
        fillOpacity: 1,
      }).addTo(map);

      map.on("click", (e: LType.LeafletMouseEvent) => {
        const lat = Number(e.latlng.lat.toFixed(7));
        const lng = Number(e.latlng.lng.toFixed(7));
        marker.setLatLng([lat, lng]);
        onChange(lat, lng);
      });

      mapRef.current = map;
      markerRef.current = marker;
    }

    init();

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (markerRef.current && mapRef.current && Number.isFinite(latitude) && Number.isFinite(longitude)) {
      markerRef.current.setLatLng([latitude, longitude]);
    }
  }, [latitude, longitude]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className="h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
      />
      <p className="text-xs text-slate-500">
        Klik pada peta untuk menentukan titik koordinat SPBU secara akurat.
      </p>
    </div>
  );
}
