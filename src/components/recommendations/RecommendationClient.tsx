"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Crosshair,
  MapPin,
  Navigation,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { REGION_CENTERS } from "@/lib/geo";
import { formatRelativeID } from "@/lib/utils";
import {
  FreshnessBadge,
  FuelBadge,
  OperatorBadge,
  QueueBadge,
} from "@/components/ui/status-badges";
import type { RecommendedSpbu } from "@/types/database";

const CARD_PHOTOS = [
  "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1527018601619-a508a2be00cd?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=800&q=80",
];

export function RecommendationClient() {
  const [fuel, setFuel] = useState("pertalite");
  const [region, setRegion] = useState("Tanjung Karang Pusat");
  const [coords, setCoords] = useState<[number, number] | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RecommendedSpbu[] | null>(null);

  const fetchRecommendations = useCallback(
    async (lat?: number, lng?: number, selectedRegion?: string, selectedFuel?: string) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ fuel: selectedFuel ?? fuel, limit: "6" });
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
    },
    [fuel]
  );

  useEffect(() => {
    fetchRecommendations(undefined, undefined, "Tanjung Karang Pusat", "pertalite");
  }, [fetchRecommendations]);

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
    <div>
      {/* Dark Header Banner with Floating Filter Card */}
      <div className="relative overflow-hidden bg-[#0B132B] py-12 text-white">
        <img
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1600&q=80"
          alt="Rekomendasi SPBU"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/95 to-[#003B75]/85" />
        <div className="topo-overlay absolute inset-0" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="rounded-full border border-emerald-400/30 bg-[#00A651]/20 px-3 py-1 text-xs font-bold text-emerald-300">
            Sistem Pendukung Keputusan
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
            Rekomendasi SPBU Alternatif
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-300 sm:text-base">
            Temukan SPBU terbaik berdasarkan jarak tempuh, kepadatan antrean, dan kesesuaian produk
            BBM Pertamina yang tersedia.
          </p>

          {/* Floating White Filter Card */}
          <div className="mt-7 rounded-3xl bg-white p-5 text-slate-800 shadow-2xl sm:p-6">
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
              <div className="md:col-span-4">
                <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Produk BBM Pertamina
                </label>
                <select
                  value={fuel}
                  onChange={(e) => setFuel(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#0B132B] outline-none focus:border-[#0054A6]"
                >
                  <option value="pertalite">Pertalite (RON 90)</option>
                  <option value="pertamax">Pertamax (RON 92)</option>
                  <option value="solar">Solar / Biosolar (CN 48)</option>
                </select>
              </div>

              <div className="md:col-span-4">
                <label className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Wilayah Kecamatan (Fallback Tanpa GPS)
                </label>
                <select
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                    setCoords(null);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#0B132B] outline-none focus:border-[#0054A6]"
                >
                  {Object.keys(REGION_CENTERS).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2.5 md:col-span-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() =>
                    coords
                      ? fetchRecommendations(coords[0], coords[1])
                      : fetchRecommendations(undefined, undefined, region)
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0054A6] px-4 py-3 text-sm font-bold text-white shadow-glow-blue transition-all hover:bg-[#003B75] disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{loading ? "Menghitung..." : "Cari Rekomendasi"}</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleUseGps}
                  title="Gunakan Lokasi GPS Saya"
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-[#00A651] transition-all hover:bg-emerald-100 disabled:opacity-50"
                >
                  <Crosshair className="h-4 w-4" />
                  <span>GPS</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex flex-col justify-between gap-4 border-t border-slate-100 pt-4 lg:flex-row lg:items-center">
              <p className="text-xs text-slate-500">
                Hanya menampilkan SPBU dengan ketersediaan BBM{" "}
                <strong className="text-[#00A651]">Tersedia</strong> atau{" "}
                <strong className="text-amber-600">Terbatas</strong> dengan pembobotan:
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-[#0054A6]">Jarak: 45%</span>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[#00A651]">
                  Antrean: 35%
                </span>
                <span className="rounded-full bg-red-50 px-3 py-1 text-[#ED1C24]">
                  Status BBM: 20%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Area */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {results !== null && results.length === 0 && (
          <div className="rounded-3xl border border-slate-200/80 bg-white p-10 text-center shadow-soft">
            <AlertCircle className="mx-auto h-10 w-10 text-amber-500" />
            <h3 className="mt-3 font-display text-lg font-bold text-[#0B132B]">
              Belum Ada SPBU dengan Data Stok Tersedia untuk Produk Ini
            </h3>
            <p className="mx-auto mt-1 max-w-lg text-sm text-slate-600">
              BBMGO tidak membuat rekomendasi palsu jika status ketersediaan BBM masih{" "}
              <strong>Belum diketahui</strong> atau <strong>Habis</strong>. Silakan cek{" "}
              <Link href="/peta" className="font-semibold text-[#0054A6] underline">
                Peta SPBU
              </Link>{" "}
              untuk melihat seluruh lokasi SPBU.
            </p>
          </div>
        )}

        {results && results.length > 0 && (
          <>
            <div className="mb-6">
              <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
                Rekomendasi Terbaik {coords ? "di Sekitar Lokasi GPS Anda" : `di Sekitar ${region}`}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Diurutkan berdasarkan skor kecocokan tertinggi saat ini.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {results.map((item, idx) => {
                const rankBadge =
                  idx === 0
                    ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-white"
                    : idx === 1
                      ? "bg-[#0054A6] text-white"
                      : "bg-[#00A651] text-white";
                const photo = CARD_PHOTOS[idx % CARD_PHOTOS.length];

                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-soft transition-all hover:-translate-y-1"
                  >
                    <div>
                      <div className="relative h-44">
                        <img
                          src={photo}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B] via-[#0B132B]/30 to-transparent" />
                        <span
                          className={`absolute left-3.5 top-3.5 rounded-full px-3 py-1 font-display text-xs font-extrabold shadow ${rankBadge}`}
                        >
                          Peringkat #{idx + 1}
                        </span>
                        <span className="absolute right-3.5 top-3.5 rounded-full border border-white/15 bg-[#0B132B]/90 px-3 py-1 font-display text-xs font-extrabold text-emerald-300 backdrop-blur-md">
                          Skor {Math.round(item.score)}%
                        </span>
                        <div className="absolute bottom-3 left-4 right-4 text-white">
                          <span className="text-[11px] font-bold text-sky-300">{item.code}</span>
                          <h3 className="font-display text-lg font-bold leading-snug">
                            {item.name}
                          </h3>
                        </div>
                      </div>

                      <div className="space-y-3 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#ED1C24]" />
                            {item.distance_km.toFixed(2)} km &bull; {item.district}
                          </span>
                          <QueueBadge status={item.queue_status} />
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                          <OperatorBadge verified={item.operator_verified} />
                          <FreshnessBadge updatedAt={item.queue_updated_at} />
                        </div>

                        <p className="line-clamp-1 text-xs text-slate-500">{item.address}</p>

                        <div className="flex flex-wrap gap-1.5">
                          {item.fuels.map((f) => (
                            <div key={f.fuel_code} className="flex items-center gap-1 text-[11px]">
                              <span className="font-medium text-slate-600">{f.fuel_name}:</span>
                              <FuelBadge status={f.status} />
                            </div>
                          ))}
                        </div>

                        <div className="rounded-2xl bg-slate-50 p-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                            Alasan Rekomendasi
                          </p>
                          <ul className="mt-1.5 space-y-1">
                            {item.reasons.map((r) => (
                              <li
                                key={r}
                                className="flex items-start gap-1.5 text-xs text-[#0B132B]"
                              >
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00A651]" />
                                <span>{r}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-5 py-3.5">
                      <span className="flex items-center gap-1 text-[11px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        {formatRelativeID(item.queue_updated_at)}
                      </span>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/spbu/${item.id}`}
                          className="rounded-xl bg-[#0054A6] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#003B75]"
                        >
                          Detail SPBU
                        </Link>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 rounded-xl bg-[#00A651] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-600"
                        >
                          <Navigation className="h-3.5 w-3.5" /> Rute
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
