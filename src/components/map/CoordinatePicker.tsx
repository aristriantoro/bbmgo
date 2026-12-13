"use client";

import { useEffect, useRef } from "react";
import type LType from "leaflet";
import {
  BANDAR_LAMPUNG_BOUNDS,
  BANDAR_LAMPUNG_POLYGON,
  DEFAULT_MAP_CENTER,
  isWithinBandarLampung,
} from "@/lib/geo";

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

  const insideBoundary = isWithinBandarLampung(latitude, longitude);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const L = (await import("leaflet")).default;
      if (!mounted || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: [
          latitude || DEFAULT_MAP_CENTER[0],
          longitude || DEFAULT_MAP_CENTER[1],
        ],
        zoom: 12,
        minZoom: 11,
        maxBounds: BANDAR_LAMPUNG_BOUNDS,
        maxBoundsViscosity: 0.9,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);

      L.polygon(BANDAR_LAMPUNG_POLYGON, {
        color: "#0054A6",
        weight: 2,
        dashArray: "6 6",
        fillColor: "#0054A6",
        fillOpacity: 0.06,
        interactive: false,
      }).addTo(map);

      const marker = L.circleMarker([latitude, longitude], {
        radius: 9,
        fillColor: "#ED1C24",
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
    if (
      markerRef.current &&
      mapRef.current &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude)
    ) {
      markerRef.current.setLatLng([latitude, longitude]);
    }
  }, [latitude, longitude]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className="h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
      />
      {insideBoundary ? (
        <p className="text-xs text-emerald-700">
          Koordinat berada di dalam batas administratif Kota Bandar Lampung. Klik peta untuk
          menyesuaikan titik.
        </p>
      ) : (
        <p className="text-xs font-semibold text-[#ED1C24]">
          Lokasi SPBU harus berada di wilayah Kota Bandar Lampung (di dalam area garis putus-putus
          biru).
        </p>
      )}
    </div>
  );
}
