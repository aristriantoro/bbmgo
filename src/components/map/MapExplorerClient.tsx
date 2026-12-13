"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Crosshair,
  ExternalLink,
  Filter,
  MapPin,
  Navigation,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { haversineKm } from "@/lib/geo";
import { useSpbuRealtime } from "@/hooks/useSpbuRealtime";
import { formatDateTimeID } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  FreshnessBadge,
  FuelBadge,
  OperatorBadge,
  QueueBadge,
} from "@/components/ui/status-badges";
import type { SpbuWithDetails } from "@/types/database";

const SpbuMapDynamic = dynamic(
  () => import("@/components/map/SpbuMap").then((m) => m.SpbuMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[560px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
        Memuat peta SPBU...
      </div>
    ),
  }
);

export function MapExplorerClient({
  initialSpbus,
}: {
  initialSpbus: SpbuWithDetails[];
}) {
  useSpbuRealtime(30000);
  const [search, setSearch] = useState("");
  const [province, setProvince] = useState("all");
  const [city, setCity] = useState("all");
  const [queueFilter, setQueueFilter] = useState("all");
  const [fuelFilter, setFuelFilter] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [userLoc, setUserLoc] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);

  const provinces = useMemo(
    () => Array.from(new Set(initialSpbus.map((s) => s.province))).sort(),
    [initialSpbus]
  );

  const cities = useMemo(() => {
    const base =
      province === "all"
        ? initialSpbus
        : initialSpbus.filter((s) => s.province === province);
    return Array.from(new Set(base.map((s) => s.city))).sort();
  }, [initialSpbus, province]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = initialSpbus.filter((s) => {
      if (province !== "all" && s.province !== province) return false;
      if (city !== "all" && s.city !== city) return false;
      if (queueFilter !== "all" && s.queue_status !== queueFilter) return false;
      if (verifiedOnly && !s.operator_verified) return false;
      if (fuelFilter !== "all") {
        const hasFuel = s.fuels.some(
          (f) =>
            f.fuel_code === fuelFilter &&
            (f.status === "tersedia" || f.status === "terbatas")
        );
        if (!hasFuel) return false;
      }
      if (q) {
        const match =
          s.name.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q) ||
          s.address.toLowerCase().includes(q) ||
          s.district.toLowerCase().includes(q) ||
          s.city.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });

    if (userLoc) {
      list = list
        .map((s) => ({
          ...s,
          distance_km: haversineKm(userLoc[0], userLoc[1], s.latitude, s.longitude),
        }))
        .sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
    }

    return list;
  }, [initialSpbus, search, province, city, queueFilter, fuelFilter, verifiedOnly, userLoc]);

  function handleLocateMe() {
    if (!navigator.geolocation) {
      toast.error("Browser Anda tidak mendukung fitur geolokasi.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLoc([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
        toast.success("Lokasi Anda berhasil ditemukan. Daftar diurutkan berdasarkan jarak terdekat.");
      },
      () => {
        setLocating(false);
        toast.error("Izin lokasi ditolak atau gagal mendapatkan koordinat.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div>
      {/* Dark Header Banner */}
      <div className="topo-overlay border-b border-white/10 bg-[#0B132B] py-10 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
                Eksplorasi Geospasial
              </span>
              <h1 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
                Peta Lokasi SPBU
              </h1>
              <p className="mt-1 text-sm text-slate-300">
                Jelajahi lokasi SPBU nyata dari database, pantau kondisi antrean, dan cek
                ketersediaan BBM Pertamina.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={locating}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-[#0054A6] px-4 py-2.5 text-xs font-bold text-white shadow-glow-blue transition-all hover:bg-blue-600 disabled:opacity-50 sm:text-sm"
            >
              <Crosshair className="h-4 w-4" />
              <span>{locating ? "Mencari lokasi..." : "Gunakan Lokasi Saya"}</span>
            </button>
          </div>

          {/* Dark Filter Card */}
          <div className="mt-6 space-y-3 rounded-2xl border border-white/10 bg-[#131E3A]/90 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama SPBU, kode, atau alamat..."
                  className="w-full rounded-xl border border-white/15 bg-[#0B132B] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-slate-400 outline-none focus:border-sky-400"
                />
              </div>

              <select
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value);
                  setCity("all");
                }}
                className="rounded-xl border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
              >
                <option value="all">Semua Provinsi</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
              >
                <option value="all">Semua Kota/Kab</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={queueFilter}
                onChange={(e) => setQueueFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
              >
                <option value="all">Semua Antrean</option>
                <option value="sepi">Antrean Sepi</option>
                <option value="sedang">Antrean Sedang</option>
                <option value="padat">Antrean Padat</option>
                <option value="belum_diketahui">Belum Diketahui</option>
              </select>

              <select
                value={fuelFilter}
                onChange={(e) => setFuelFilter(e.target.value)}
                className="rounded-xl border border-white/15 bg-[#0B132B] px-3.5 py-2.5 text-sm text-white outline-none focus:border-sky-400"
              >
                <option value="all">Semua BBM</option>
                <option value="pertalite">Pertalite Tersedia</option>
                <option value="pertamax">Pertamax Tersedia</option>
                <option value="solar">Solar Tersedia</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-slate-200">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0054A6]"
                />
                <span>Hanya SPBU Pertamina Terverifikasi</span>
              </label>
              <span className="flex items-center gap-1.5 font-bold text-sky-300">
                <Filter className="h-3.5 w-3.5" />
                Menampilkan {filtered.length} dari {initialSpbus.length} SPBU
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Map + List Split View */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-3 shadow-soft lg:col-span-7 xl:col-span-8">
            <SpbuMapDynamic
              spbus={filtered}
              selectedId={selectedId}
              userLocation={userLoc}
              heightClass="h-[460px] lg:h-[580px]"
              onSelectSpbu={(s) => setSelectedId(s.id)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-1 pt-3 text-xs font-semibold text-slate-600">
              <div className="flex flex-wrap items-center gap-4">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#00A651]" /> Sepi
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Sedang
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ED1C24]" /> Padat
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Belum diketahui /
                  Kedaluwarsa
                </span>
              </div>
              <span className="text-slate-400">Klik kartu di kanan untuk fokus lokasi</span>
            </div>
          </div>

          <div className="lg:col-span-5 xl:col-span-4">
            <div className="custom-scroll max-h-[630px] space-y-3.5 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-soft">
                  <MapPin className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-sm font-bold text-[#0B132B]">
                    Tidak ada SPBU yang cocok dengan filter
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Coba ubah kata kunci pencarian atau reset filter BBM/antrean.
                  </p>
                </div>
              ) : (
                filtered.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-sm transition-all hover:border-[#0054A6] hover:shadow-md ${
                      selectedId === s.id
                        ? "border-[#0054A6] ring-2 ring-[#0054A6]/20"
                        : "border-slate-200/90"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <OperatorBadge verified={s.operator_verified} />
                        <h3 className="mt-1.5 font-display text-base font-bold text-[#0B132B]">
                          {s.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {s.code} &bull; {s.city}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <QueueBadge status={s.queue_status} />
                        <FreshnessBadge updatedAt={s.queue_updated_at} />
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs text-slate-600">{s.address}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Update: {formatDateTimeID(s.queue_updated_at)}
                      {s.queue_updated_by_name ? ` • Petugas: ${s.queue_updated_by_name}` : ""}
                    </p>

                    {typeof s.distance_km === "number" && (
                      <p className="mt-1.5 text-xs font-bold text-[#0054A6]">
                        Jarak: {s.distance_km.toFixed(2)} km dari Anda
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {s.fuels.map((f) => (
                        <div key={f.fuel_code} className="flex items-center gap-1 text-[11px]">
                          <span className="font-medium text-slate-600">{f.fuel_name}:</span>
                          <FuelBadge status={f.status} />
                        </div>
                      ))}
                    </div>

                    <div className="mt-3.5 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <Link href={`/spbu/${s.id}`} className="flex-1">
                        <Button size="sm" variant="default" className="w-full">
                          Detail SPBU
                        </Button>
                      </Link>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${s.latitude},${s.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button size="sm" variant="green">
                          <Navigation className="h-3.5 w-3.5" />
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
