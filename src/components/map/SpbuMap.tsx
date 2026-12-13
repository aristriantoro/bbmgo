"use client";

import { useEffect, useRef } from "react";
import type LType from "leaflet";
import {
  BANDAR_LAMPUNG_BOUNDS,
  BANDAR_LAMPUNG_POLYGON,
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
} from "@/lib/geo";
import {
  formatDateTimeID,
  FUEL_STATUS_LABELS,
  getDataFreshness,
  QUEUE_LABELS,
} from "@/lib/utils";
import type { SpbuWithDetails } from "@/types/database";

interface SpbuMapProps {
  spbus: SpbuWithDetails[];
  selectedId?: number | null;
  userLocation?: [number, number] | null;
  heightClass?: string;
  onSelectSpbu?: (spbu: SpbuWithDetails) => void;
}

const QUEUE_COLOR: Record<string, string> = {
  sepi: "#00A859",
  sedang: "#F59E0B",
  padat: "#E31E24",
  belum_diketahui: "#64748B",
};

function escapeHtml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function SpbuMap({
  spbus,
  selectedId,
  userLocation,
  heightClass = "h-[520px]",
  onSelectSpbu,
}: SpbuMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const layerGroupRef = useRef<LType.LayerGroup | null>(null);
  const userLayerRef = useRef<LType.LayerGroup | null>(null);

  useEffect(() => {
    let mounted = true;

    async function init() {
      const L = (await import("leaflet")).default;
      if (!mounted || !containerRef.current || mapRef.current) return;

      const map = L.map(containerRef.current, {
        center: DEFAULT_MAP_CENTER,
        zoom: DEFAULT_MAP_ZOOM,
        minZoom: 11,
        maxBounds: BANDAR_LAMPUNG_BOUNDS,
        maxBoundsViscosity: 0.9,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      L.polygon(BANDAR_LAMPUNG_POLYGON, {
        color: "#0054A6",
        weight: 1.5,
        dashArray: "6 6",
        fillColor: "#0054A6",
        fillOpacity: 0.03,
        interactive: false,
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      userLayerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setTimeout(() => {
        map.invalidateSize();
      }, 150);
    }

    init();

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function renderMarkers() {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapRef.current || !layerGroupRef.current) return;

      layerGroupRef.current.clearLayers();
      const markersById = new Map<number, LType.CircleMarker>();

      for (const s of spbus) {
        const freshness = getDataFreshness(s.queue_updated_at);
        const color =
          freshness.isExpired || s.queue_status === "belum_diketahui"
            ? "#64748B"
            : QUEUE_COLOR[s.queue_status] ?? "#64748B";
        const marker = L.circleMarker([s.latitude, s.longitude], {
          radius: selectedId === s.id ? 11 : 8,
          fillColor: color,
          color: "#FFFFFF",
          weight: selectedId === s.id ? 3 : 2,
          opacity: 1,
          fillOpacity: 0.92,
        });

        const fuelsHtml = s.fuels
          .map(
            (f) =>
              `<div style="display:flex;justify-content:space-between;font-size:11px;margin-top:2px;">
                <span style="color:#475569;">${escapeHtml(f.fuel_name)}</span>
                <strong style="color:#142B45;">${escapeHtml(FUEL_STATUS_LABELS[f.status])}</strong>
              </div>`
          )
          .join("");

        const freshnessTag =
          freshness.status === "fresh"
            ? `<span style="display:inline-block;background:#ECFDF5;color:#00A859;padding:2px 6px;border-radius:999px;font-size:10px;font-weight:700;">${escapeHtml(freshness.label)}</span>`
            : freshness.status === "stale"
              ? `<span style="display:inline-block;background:#FFFBEB;color:#B45309;padding:2px 6px;border-radius:999px;font-size:10px;font-weight:700;">${escapeHtml(freshness.label)}</span>`
              : `<span style="display:inline-block;background:#F1F5F9;color:#475569;padding:2px 6px;border-radius:999px;font-size:10px;font-weight:600;">${escapeHtml(freshness.label)}</span>`;

        const petugasInfo = s.queue_updated_by_name
          ? `<div style="font-size:10px;color:#00529C;margin-top:2px;">Petugas: ${escapeHtml(s.queue_updated_by_name)}</div>`
          : "";

        const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`;

        marker.bindPopup(
          `<div style="min-width:230px;font-family:inherit;">
            <div style="margin-bottom:4px;display:flex;gap:4px;flex-wrap:wrap;">${freshnessTag}</div>
            <div style="font-weight:700;font-size:14px;color:#142B45;">${escapeHtml(s.name)}</div>
            <div style="font-size:11px;color:#64748B;margin-bottom:6px;">${escapeHtml(s.address)}, ${escapeHtml(s.city)}</div>
            <div style="font-size:12px;margin-bottom:4px;">
              Antrean: <strong style="color:${color};">${escapeHtml(QUEUE_LABELS[s.queue_status])}</strong>
            </div>
            <div style="font-size:10px;color:#64748B;margin-bottom:6px;">
              Update: ${escapeHtml(formatDateTimeID(s.queue_updated_at))}
              ${petugasInfo}
            </div>
            <div style="border-top:1px solid #E2E8F0;padding-top:6px;margin-bottom:8px;">
              ${fuelsHtml || '<div style="font-size:11px;color:#64748B;">Data BBM belum tersedia</div>'}
            </div>
            <div style="display:flex;gap:6px;">
              <a href="/spbu/${s.id}" style="flex:1;text-align:center;background:#00529C;color:#fff;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;text-decoration:none;">Detail SPBU</a>
              <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;background:#00A859;color:#fff;padding:6px 8px;border-radius:8px;font-size:11px;font-weight:600;text-decoration:none;">Navigasi</a>
            </div>
          </div>`
        );

        marker.on("click", () => {
          onSelectSpbu?.(s);
        });

        marker.addTo(layerGroupRef.current!);
        markersById.set(s.id, marker);
      }

      if (selectedId && markersById.has(selectedId)) {
        const target = spbus.find((x) => x.id === selectedId);
        if (target) {
          mapRef.current.setView([target.latitude, target.longitude], 15, {
            animate: true,
          });
          markersById.get(selectedId)?.openPopup();
        }
      }
    }

    renderMarkers();
    return () => {
      cancelled = true;
    };
  }, [spbus, selectedId, onSelectSpbu]);

  useEffect(() => {
    let cancelled = false;
    async function renderUserLocation() {
      const L = (await import("leaflet")).default;
      if (cancelled || !mapRef.current || !userLayerRef.current) return;
      userLayerRef.current.clearLayers();
      if (userLocation) {
        L.circleMarker(userLocation, {
          radius: 9,
          fillColor: "#00529C",
          color: "#FFFFFF",
          weight: 3,
          fillOpacity: 1,
        })
          .bindPopup("<strong>Lokasi Anda</strong>")
          .addTo(userLayerRef.current);
        mapRef.current.setView(userLocation, 13, { animate: true });
      }
    }
    renderUserLocation();
    return () => {
      cancelled = true;
    };
  }, [userLocation]);

  return (
    <div
      ref={containerRef}
      className={`w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 ${heightClass}`}
    />
  );
}
