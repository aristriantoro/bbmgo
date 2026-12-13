"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Crosshair,
  Fuel,
  MapPin,
  Navigation,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { haversineKm } from "@/lib/geo";
import { useSpbuRealtime } from "@/hooks/useSpbuRealtime";
import { formatDateTimeID, formatRelativeID, getDataFreshness } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FreshnessBadge, FuelBadge, QueueBadge } from "@/components/ui/status-badges";
import type { PublicStats, SafeUser, SpbuWithDetails } from "@/types/database";

export function UserInfoDashboardClient({
  user,
  stats,
  spbus,
}: {
  user: SafeUser;
  stats: PublicStats;
  spbus: SpbuWithDetails[];
}) {
  useSpbuRealtime(30000);
  const [userLoc, setUserLoc] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);

  const latestUpdatedSpbus = useMemo(() => {
    return [...spbus]
      .sort((a, b) => {
        const ta = a.queue_updated_at ? new Date(a.queue_updated_at).getTime() : 0;
        const tb = b.queue_updated_at ? new Date(b.queue_updated_at).getTime() : 0;
        return tb - ta;
      })
      .slice(0, 6);
  }, [spbus]);

  const recommendedSpbus = useMemo(() => {
    const queueScore: Record<string, number> = {
      sepi: 100,
      sedang: 65,
      belum_diketahui: 25,
      padat: 10,
    };

    return spbus
      .map((s) => {
        const freshness = getDataFreshness(s.queue_updated_at);
        let score = queueScore[s.queue_status] ?? 20;
        if (freshness.status === "fresh") score += 20;
        else if (freshness.isExpired) score -= 25;

        const availCount = s.fuels.filter(
          (f) => f.status === "tersedia" || f.status === "terbatas"
        ).length;
        score += availCount * 10;

        const dist = userLoc
          ? haversineKm(userLoc[0], userLoc[1], s.latitude, s.longitude)
          : undefined;
        if (dist !== undefined) {
          score -= dist * 4;
        }

        return { ...s, distance_km: dist, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [spbus, userLoc]);

  function handleLocateMe() {
    if (!navigator.geolocation) {
      toast.error("Browser Anda tidak mendukung geolokasi.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLoc([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
        toast.success("Rekomendasi disesuaikan dengan lokasi Anda.");
      },
      () => {
        setLocating(false);
        toast.error("Gagal mendapatkan lokasi.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0B132B] p-6 text-white shadow-soft sm:p-8">
        <img
          src="/images/spbu-hero.jpg"
          alt="SPBU Pertamina Bandar Lampung"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/90 to-[#0B132B]/75" />
        <div className="topo-overlay absolute inset-0" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Area Layanan: Kota Bandar Lampung, Lampung
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Halo, {user.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Pantau kondisi antrean dan ketersediaan BBM terkini yang diperbarui langsung oleh
              petugas SPBU.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/peta">
              <Button variant="default">
                <MapPin className="h-4 w-4" />
                Buka Peta SPBU
              </Button>
            </Link>
            <Link href="/rekomendasi">
              <Button variant="green">
                <Navigation className="h-4 w-4" />
                Rekomendasi SPBU
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-slate-500">Total SPBU Tersedia</p>
              <p className="mt-1 text-2xl font-extrabold text-[#142B45]">{stats.totalSpbu}</p>
            </div>
            <Fuel className="h-7 w-7 text-[#00529C]" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-slate-500">Antrean Sepi</p>
              <p className="mt-1 text-2xl font-extrabold text-[#00A859]">
                {stats.queueCounts.sepi}
              </p>
            </div>
            <CheckCircle2 className="h-7 w-7 text-[#00A859]" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-slate-500">Antrean Sedang</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-600">
                {stats.queueCounts.sedang}
              </p>
            </div>
            <Clock className="h-7 w-7 text-amber-500" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-semibold text-slate-500">Antrean Padat</p>
              <p className="mt-1 text-2xl font-extrabold text-[#E31E24]">
                {stats.queueCounts.padat}
              </p>
            </div>
            <Clock className="h-7 w-7 text-[#E31E24]" />
          </CardContent>
        </Card>
      </div>

      {/* Rekomendasi SPBU */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#00A859]" />
            Rekomendasi SPBU Terbaik Saat Ini
          </CardTitle>
          <Button size="sm" variant="outline" onClick={handleLocateMe} disabled={locating}>
            <Crosshair className="h-4 w-4 text-[#00529C]" />
            {locating ? "Mencari Lokasi..." : userLoc ? "Perbarui Lokasi Saya" : "Urutkan dari Lokasi Saya"}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {recommendedSpbus.map((s) => (
              <div
                key={s.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F5F7FA] p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <QueueBadge status={s.queue_status} />
                    <FreshnessBadge updatedAt={s.queue_updated_at} />
                    {s.distance_km !== undefined && (
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#00529C]">
                        {s.distance_km.toFixed(1)} km
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-base font-extrabold text-[#142B45]">{s.name}</h3>
                  <p className="text-xs text-slate-600">
                    {s.address}, {s.district}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {s.fuels.map((f) => (
                      <div
                        key={f.fuel_code}
                        className="flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px]"
                      >
                        <span className="font-semibold text-slate-600">{f.fuel_name}:</span>
                        <FuelBadge status={f.status} />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs">
                  <span className="text-slate-500">
                    Update: {formatRelativeID(s.queue_updated_at)}
                  </span>
                  <Link href={`/spbu/${s.id}`} className="font-bold text-[#00529C] hover:underline">
                    Lihat Detail &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daftar SPBU Terbaru */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Pembaruan Kondisi SPBU Terbaru</CardTitle>
          <Link href="/peta" className="text-xs font-bold text-[#00529C] hover:underline">
            Lihat Semua di Peta
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {latestUpdatedSpbus.map((s) => (
              <Link
                key={s.id}
                href={`/spbu/${s.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <QueueBadge status={s.queue_status} />
                  <FreshnessBadge updatedAt={s.queue_updated_at} />
                </div>
                <h3 className="mt-2.5 text-sm font-bold text-[#142B45]">{s.name}</h3>
                <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                  {s.district}, {s.city}
                </p>
                <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                  <p className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDateTimeID(s.queue_updated_at)}
                  </p>
                  {s.queue_updated_by_name && (
                    <p className="flex items-center gap-1 text-[#00529C]">
                      <UserCheck className="h-3 w-3" />
                      Petugas: {s.queue_updated_by_name}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
