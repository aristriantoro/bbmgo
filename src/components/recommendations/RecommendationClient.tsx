"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Crosshair,
  MapPin,
  Navigation,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { REGION_CENTERS } from "@/lib/geo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import {
  FuelBadge,
  OperatorBadge,
  QueueBadge,
} from "@/components/ui/status-badges";
import type { RecommendedSpbu } from "@/types/database";

export function RecommendationClient() {
  const [fuel, setFuel] = useState("pertalite");
  const [region, setRegion] = useState("Tanjung Karang Pusat");
  const [coords, setCoords] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RecommendedSpbu[] | null>(null);

  async function fetchRecommendations(lat?: number, lng?: number, selectedRegion?: string) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ fuel, limit: "6" });
      if (typeof lat === "number" && typeof lng === "number") {
        params.set("lat", String(lat));
        params.set("lng", String(lng));
      } else if (selectedRegion) {
        params.set("region", selectedRegion);
      }

      const res = await fetch(`/api/recommendations?${params.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal menghitung rekomendasi.");
        return;
      }
      setResults(data.data);
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  function handleUseGps() {
    if (!navigator.geolocation) {
      toast.error("Browser Anda tidak mendukung geolokasi.");
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCoords([lat, lng]);
        fetchRecommendations(lat, lng);
      },
      () => {
        setLoading(false);
        toast.error("Gagal memperoleh lokasi GPS. Gunakan pilihan wilayah kecamatan.");
      }
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Produk BBM Pertamina
              </label>
              <Select value={fuel} onChange={(e) => setFuel(e.target.value)}>
                <option value="pertalite">Pertalite (RON 90)</option>
                <option value="pertamax">Pertamax (RON 92)</option>
                <option value="solar">Solar / Biosolar</option>
              </Select>
            </div>

            <div className="md:col-span-4">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Wilayah Kecamatan (Fallback tanpa GPS)
              </label>
              <Select
                value={region}
                onChange={(e) => {
                  setRegion(e.target.value);
                  setCoords(null);
                }}
              >
                {Object.keys(REGION_CENTERS).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex flex-wrap gap-2 md:col-span-4">
              <Button
                type="button"
                variant="default"
                className="flex-1"
                disabled={loading}
                onClick={() =>
                  coords
                    ? fetchRecommendations(coords[0], coords[1])
                    : fetchRecommendations(undefined, undefined, region)
                }
              >
                <Sparkles className="h-4 w-4" />
                {loading ? "Menghitung..." : "Cari Rekomendasi"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={handleUseGps}
                title="Gunakan Lokasi GPS Saya"
              >
                <Crosshair className="h-4 w-4 text-[#00529C]" />
                GPS
              </Button>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Sistem rekomendasi hanya menampilkan SPBU dengan ketersediaan BBM pilihan yang
            terverifikasi <strong>Tersedia</strong> atau <strong>Terbatas</strong>, serta
            memperhitungkan jarak (45%), antrean (35%), dan status BBM (20%).
          </p>
        </CardContent>
      </Card>

      {results !== null && results.length === 0 && (
        <Card>
          <CardContent className="p-10 text-center">
            <AlertCircle className="mx-auto h-10 w-10 text-amber-500" />
            <h3 className="mt-3 text-base font-bold text-[#142B45]">
              Belum Ada SPBU dengan Data Stok Terverifikasi untuk Produk Ini
            </h3>
            <p className="mx-auto mt-1 max-w-lg text-sm text-slate-600">
              BBMGO tidak membuat rekomendasi palsu jika status ketersediaan BBM masih{" "}
              <strong>Belum diketahui</strong> atau <strong>Habis</strong>. Silakan cek{" "}
              <Link href="/peta" className="font-semibold text-[#00529C] underline">
                Peta SPBU
              </Link>{" "}
              atau kirim laporan kondisi SPBU setelah Anda berkunjung.
            </p>
          </CardContent>
        </Card>
      )}

      {results && results.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {results.map((item, idx) => (
            <Card key={item.id} className="flex flex-col justify-between">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#00529C] text-xs font-extrabold text-white">
                    #{idx + 1}
                  </span>
                  <QueueBadge status={item.queue_status} />
                </div>

                <div className="mt-3">
                  <OperatorBadge verified={item.operator_verified} />
                  <h3 className="mt-1.5 text-base font-bold text-[#142B45]">
                    {item.name}
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {item.city} &bull;{" "}
                    {item.distance_km.toFixed(2)} km
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.fuels.map((f) => (
                    <div key={f.fuel_code} className="flex items-center gap-1 text-xs">
                      <span className="text-slate-600">{f.fuel_name}:</span>
                      <FuelBadge status={f.status} />
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-xl bg-[#F5F7FA] p-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Alasan Rekomendasi
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {item.reasons.map((r) => (
                      <li key={r} className="flex items-start gap-1.5 text-xs text-[#142B45]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00A859]" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-4 flex gap-2">
                  <Link href={`/spbu/${item.id}`} className="flex-1">
                    <Button size="sm" variant="default" className="w-full">
                      Detail SPBU
                    </Button>
                  </Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="green">
                      <Navigation className="h-4 w-4" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
