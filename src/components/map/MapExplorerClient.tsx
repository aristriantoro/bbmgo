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
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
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
      <div className="flex h-[540px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-sm text-slate-500">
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
    <div className="space-y-6">
      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama SPBU, kode, atau alamat..."
                className="pl-9"
              />
            </div>

            <div className="md:col-span-2">
              <Select
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value);
                  setCity("all");
                }}
              >
                <option value="all">Semua Provinsi</option>
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select value={city} onChange={(e) => setCity(e.target.value)}>
                <option value="all">Semua Kota/Kab</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select
                value={queueFilter}
                onChange={(e) => setQueueFilter(e.target.value)}
              >
                <option value="all">Semua Antrean</option>
                <option value="sepi">Antrean Sepi</option>
                <option value="sedang">Antrean Sedang</option>
                <option value="padat">Antrean Padat</option>
                <option value="belum_diketahui">Belum Diketahui</option>
              </Select>
            </div>

            <div className="md:col-span-2">
              <Select
                value={fuelFilter}
                onChange={(e) => setFuelFilter(e.target.value)}
              >
                <option value="all">Semua BBM</option>
                <option value="pertalite">Pertalite Tersedia</option>
                <option value="pertamax">Pertamax Tersedia</option>
                <option value="solar">Solar Tersedia</option>
              </Select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#142B45]">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#00529C] focus:ring-[#00529C]"
                />
                Hanya SPBU Pertamina Terverifikasi
              </label>
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <Filter className="h-3.5 w-3.5" />
                Menampilkan <strong className="text-[#142B45]">{filtered.length}</strong> dari{" "}
                {initialSpbus.length} SPBU
              </span>
            </div>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleLocateMe}
              disabled={locating}
            >
              <Crosshair className="h-4 w-4 text-[#00529C]" />
              {locating ? "Mencari lokasi..." : "Lokasi Saya"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Map + List */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <SpbuMapDynamic
            spbus={filtered}
            selectedId={selectedId}
            userLocation={userLoc}
            heightClass="h-[560px]"
            onSelectSpbu={(s) => setSelectedId(s.id)}
          />
          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#00A859]" /> Sepi
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-amber-500" /> Sedang
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-[#E31E24]" /> Padat
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-slate-500" /> Belum diketahui / Kedaluwarsa
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4">
          <div className="max-h-[590px] space-y-3 overflow-y-auto pr-1">
            {filtered.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <MapPin className="mx-auto h-10 w-10 text-slate-300" />
                  <p className="mt-3 text-sm font-semibold text-[#142B45]">
                    Tidak ada SPBU yang cocok dengan filter
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Coba ubah kata kunci pencarian atau reset filter BBM/antrean.
                  </p>
                </CardContent>
              </Card>
            ) : (
              filtered.map((s) => (
                <Card
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`cursor-pointer transition-all hover:border-[#00529C]/40 ${
                    selectedId === s.id
                      ? "border-[#00529C] ring-2 ring-[#00529C]/20"
                      : ""
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <OperatorBadge verified={s.operator_verified} />
                        <h3 className="mt-1.5 text-sm font-bold text-[#142B45]">
                          {s.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {s.code} &bull; {s.city}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <QueueBadge status={s.queue_status} />
                        <FreshnessBadge updatedAt={s.queue_updated_at} />
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                      {s.address}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Update: {formatDateTimeID(s.queue_updated_at)}
                      {s.queue_updated_by_name ? ` • Petugas: ${s.queue_updated_by_name}` : ""}
                    </p>

                    {typeof s.distance_km === "number" && (
                      <p className="mt-1.5 text-xs font-semibold text-[#00529C]">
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

                    <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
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
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
