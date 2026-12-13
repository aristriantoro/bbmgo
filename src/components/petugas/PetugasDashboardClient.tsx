"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  History,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  formatDateTimeID,
  FUEL_STATUS_LABELS,
  getDataFreshness,
  QUEUE_LABELS,
} from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FreshnessBadge, FuelBadge, QueueBadge } from "@/components/ui/status-badges";
import type {
  FuelHistoryRecord,
  FuelStatusType,
  QueueHistoryRecord,
  QueueStatusType,
  SafeUser,
  SpbuWithDetails,
} from "@/types/database";

const QUEUE_OPTIONS: {
  value: Exclude<QueueStatusType, "belum_diketahui">;
  title: string;
  desc: string;
  activeClass: string;
  dotClass: string;
}[] = [
  {
    value: "sepi",
    title: "SEPI",
    desc: "Antrean kendaraan sedikit dan pelayanan relatif lancar.",
    activeClass: "border-[#00A859] bg-emerald-50 text-[#00A859] ring-2 ring-[#00A859]/20",
    dotClass: "bg-[#00A859]",
  },
  {
    value: "sedang",
    title: "SEDANG",
    desc: "Antrean mulai meningkat tetapi masih terkendali.",
    activeClass: "border-amber-500 bg-amber-50 text-amber-700 ring-2 ring-amber-500/20",
    dotClass: "bg-amber-500",
  },
  {
    value: "padat",
    title: "PADAT",
    desc: "Antrean kendaraan banyak dan waktu tunggu cenderung lebih lama.",
    activeClass: "border-[#E31E24] bg-red-50 text-[#E31E24] ring-2 ring-[#E31E24]/20",
    dotClass: "bg-[#E31E24]",
  },
];

const FUEL_OPTIONS: { value: Exclude<FuelStatusType, "belum_diketahui">; label: string }[] = [
  { value: "tersedia", label: "Tersedia" },
  { value: "terbatas", label: "Terbatas" },
  { value: "habis", label: "Habis" },
];

export function PetugasDashboardClient({
  user,
  assignedSpbus,
  recentQueueHistory,
  recentFuelHistory,
}: {
  user: SafeUser;
  assignedSpbus: SpbuWithDetails[];
  recentQueueHistory: QueueHistoryRecord[];
  recentFuelHistory: FuelHistoryRecord[];
}) {
  const router = useRouter();
  const [confirmQueue, setConfirmQueue] = useState<{
    spbu: SpbuWithDetails;
    status: Exclude<QueueStatusType, "belum_diketahui">;
  } | null>(null);

  const [fuelDrafts, setFuelDrafts] = useState<
    Record<number, Record<number, FuelStatusType>>
  >(() => {
    const map: Record<number, Record<number, FuelStatusType>> = {};
    for (const s of assignedSpbus) {
      const fMap: Record<number, FuelStatusType> = {};
      for (const f of s.fuels) fMap[f.fuel_type_id] = f.status;
      map[s.id] = fMap;
    }
    return map;
  });

  const [confirmFuel, setConfirmFuel] = useState<{
    spbu: SpbuWithDetails;
    fuels: { fuel_type_id: number; fuel_name: string; status: FuelStatusType }[];
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const sepiCount = assignedSpbus.filter((s) => s.queue_status === "sepi").length;
  const sedangCount = assignedSpbus.filter((s) => s.queue_status === "sedang").length;
  const padatCount = assignedSpbus.filter((s) => s.queue_status === "padat").length;
  const unupdatedCount = assignedSpbus.filter(
    (s) => s.queue_status === "belum_diketahui" || getDataFreshness(s.queue_updated_at).isExpired
  ).length;

  async function handleConfirmQueue() {
    if (!confirmQueue) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/queue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spbu_id: confirmQueue.spbu.id,
          status: confirmQueue.status,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal memperbarui status antrean.");
        return;
      }
      toast.success(
        `Status antrean ${confirmQueue.spbu.name} berhasil diperbarui menjadi ${QUEUE_LABELS[confirmQueue.status]}.`
      );
      setConfirmQueue(null);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  function openFuelConfirmation(spbu: SpbuWithDetails, singleFuelId?: number) {
    const currentDraft = fuelDrafts[spbu.id] ?? {};
    const items = spbu.fuels
      .filter((f) => (singleFuelId ? f.fuel_type_id === singleFuelId : true))
      .map((f) => ({
        fuel_type_id: f.fuel_type_id,
        fuel_name: f.fuel_name,
        status: currentDraft[f.fuel_type_id] ?? f.status,
      }))
      .filter((item) => item.status !== "belum_diketahui");

    if (items.length === 0) {
      toast.error("Pilih status ketersediaan BBM (Tersedia, Terbatas, atau Habis) terlebih dahulu.");
      return;
    }

    setConfirmFuel({ spbu, fuels: items });
  }

  async function handleConfirmFuel() {
    if (!confirmFuel) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/fuels", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spbu_id: confirmFuel.spbu.id,
          fuels: confirmFuel.fuels.map((f) => ({
            fuel_type_id: f.fuel_type_id,
            status: f.status,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal memperbarui ketersediaan BBM.");
        return;
      }
      toast.success(`Ketersediaan BBM ${confirmFuel.spbu.name} berhasil diperbarui.`);
      setConfirmFuel(null);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0B132B] p-6 text-white shadow-soft sm:p-8">
        <img
          src="/images/spbu-petugas.jpg"
          alt="Petugas SPBU Operasional"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/90 to-[#0B132B]/75" />
        <div className="topo-overlay absolute inset-0" />
        <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-[#00A651]/20 px-3 py-1 text-xs font-bold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Petugas Operasional SPBU &bull; Kota Bandar Lampung
            </div>
            <h1 className="mt-2.5 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Halo, {user.name}
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Perbarui kondisi antrean dan ketersediaan BBM pada SPBU yang ditugaskan kepada Anda.
            </p>
          </div>
          <Link href="/petugas/riwayat">
            <Button variant="outline" className="border-white/20 bg-white/10 text-white hover:bg-white/20">
              <History className="h-4 w-4 text-sky-300" />
              Riwayat Pembaruan
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">SPBU Tugas Saya</span>
              <MapPin className="h-4 w-4 text-[#00529C]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#142B45]">{assignedSpbus.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Status Sepi</span>
              <CheckCircle2 className="h-4 w-4 text-[#00A859]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#00A859]">{sepiCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Status Sedang</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-amber-600">{sedangCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Status Padat</span>
              <AlertTriangle className="h-4 w-4 text-[#E31E24]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#E31E24]">{padatCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Belum Diperbarui</span>
              <Clock className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-700">{unupdatedCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Daftar SPBU Tugas Saya */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-[#142B45]">Daftar SPBU Tugas Saya</h2>

        {assignedSpbus.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center">
              <MapPin className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-base font-bold text-[#142B45]">
                Belum Ada SPBU yang Ditugaskan
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Hubungi Administrator untuk mendapatkan penugasan SPBU yang menjadi tanggung jawab
                Anda.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {assignedSpbus.map((spbu) => {
              const draft = fuelDrafts[spbu.id] ?? {};
              return (
                <Card key={spbu.id} className="overflow-hidden">
                  <div className="pertamina-stripe h-1 w-full" />
                  <CardHeader className="border-b border-slate-100 bg-white pb-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
                            {spbu.code}
                          </span>
                          <QueueBadge status={spbu.queue_status} />
                          <FreshnessBadge updatedAt={spbu.queue_updated_at} />
                        </div>
                        <CardTitle className="mt-2 text-xl text-[#142B45]">{spbu.name}</CardTitle>
                        <p className="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E31E24]" />
                          <span>
                            {spbu.address}, {spbu.district}, {spbu.city}
                          </span>
                        </p>
                      </div>
                      <div className="text-xs text-slate-500 sm:text-right">
                        <p className="font-semibold text-slate-600">Pembaruan Terakhir:</p>
                        <p>{formatDateTimeID(spbu.queue_updated_at)}</p>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="grid gap-6 p-5 lg:grid-cols-12">
                    {/* Update Antrean */}
                    <div className="space-y-3 lg:col-span-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        1. Perbarui Kondisi Antrean
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                        {QUEUE_OPTIONS.map((opt) => {
                          const isCurrent = spbu.queue_status === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => setConfirmQueue({ spbu, status: opt.value })}
                              className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                                isCurrent
                                  ? opt.activeClass
                                  : "border-slate-200 bg-white hover:border-[#00529C]/40 hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex w-full items-center justify-between">
                                <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                                  <span className={`h-2.5 w-2.5 rounded-full ${opt.dotClass}`} />
                                  {opt.title}
                                </span>
                                {isCurrent && (
                                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold uppercase">
                                    Aktif
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs text-slate-600">{opt.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Update BBM */}
                    <div className="space-y-3 lg:col-span-6">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          2. Perbarui Ketersediaan BBM
                        </p>
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => openFuelConfirmation(spbu)}
                        >
                          <Droplets className="h-3.5 w-3.5" />
                          Simpan Semua BBM
                        </Button>
                      </div>

                      <div className="space-y-3">
                        {spbu.fuels.map((f) => {
                          const selectedStatus = draft[f.fuel_type_id] ?? f.status;
                          return (
                            <div
                              key={f.fuel_type_id}
                              className="rounded-xl border border-slate-200 bg-[#F5F7FA] p-3"
                            >
                              <div className="mb-2 flex items-center justify-between">
                                <div>
                                  <span className="text-sm font-bold text-[#142B45]">
                                    {f.fuel_name}
                                  </span>
                                  <span className="ml-2 text-[11px] text-slate-500">
                                    ({formatDateTimeID(f.updated_at)})
                                  </span>
                                </div>
                                <FuelBadge status={f.status} />
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {FUEL_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      setFuelDrafts((prev) => ({
                                        ...prev,
                                        [spbu.id]: {
                                          ...(prev[spbu.id] ?? {}),
                                          [f.fuel_type_id]: opt.value,
                                        },
                                      }))
                                    }
                                    className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                                      selectedStatus === opt.value
                                        ? opt.value === "tersedia"
                                          ? "border-[#00A859] bg-[#00A859] text-white"
                                          : opt.value === "terbatas"
                                            ? "border-amber-500 bg-amber-500 text-white"
                                            : "border-[#E31E24] bg-[#E31E24] text-white"
                                        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="ml-auto h-7 text-[11px]"
                                  onClick={() => openFuelConfirmation(spbu, f.fuel_type_id)}
                                >
                                  Simpan {f.fuel_name}
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Riwayat Pembaruan Terakhir */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Riwayat Antrean Terakhir Anda</CardTitle>
            <Link href="/petugas/riwayat" className="text-xs font-bold text-[#00529C] hover:underline">
              Lihat Semua
            </Link>
          </CardHeader>
          <CardContent>
            {recentQueueHistory.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">
                Belum ada riwayat pembaruan antrean.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentQueueHistory.slice(0, 5).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl bg-[#F5F7FA] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#142B45]">{h.spbu_name}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        {h.old_status && <QueueBadge status={h.old_status} />}
                        <span>&rarr;</span>
                        <QueueBadge status={h.new_status} />
                      </div>
                    </div>
                    <span className="text-slate-500">{formatDateTimeID(h.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Riwayat BBM Terakhir Anda</CardTitle>
            <Link href="/petugas/riwayat" className="text-xs font-bold text-[#00529C] hover:underline">
              Lihat Semua
            </Link>
          </CardHeader>
          <CardContent>
            {recentFuelHistory.length === 0 ? (
              <p className="py-4 text-center text-sm text-slate-500">
                Belum ada riwayat pembaruan BBM.
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentFuelHistory.slice(0, 5).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between rounded-xl bg-[#F5F7FA] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#142B45]">
                        {h.spbu_name} &bull; {h.fuel_name}
                      </p>
                      <div className="mt-1 flex items-center gap-1.5">
                        {h.old_status && <FuelBadge status={h.old_status} />}
                        <span>&rarr;</span>
                        <FuelBadge status={h.new_status} />
                      </div>
                    </div>
                    <span className="text-slate-500">{formatDateTimeID(h.created_at)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Modal: Queue */}
      {confirmQueue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#142B45]">
                Konfirmasi Pembaruan Antrean
              </h3>
              <button type="button" onClick={() => setConfirmQueue(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p>
                Anda akan memperbarui kondisi antrean untuk{" "}
                <strong className="text-[#142B45]">{confirmQueue.spbu.name}</strong>:
              </p>
              <div className="flex items-center justify-center gap-3 rounded-xl bg-[#F5F7FA] p-4">
                <QueueBadge status={confirmQueue.spbu.queue_status} />
                <span className="font-bold text-slate-400">&rarr;</span>
                <QueueBadge status={confirmQueue.status} />
              </div>
              <p className="text-xs text-slate-500">
                Perubahan ini akan langsung tampil kepada masyarakat dan tercatat atas nama Anda.
              </p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmQueue(null)}>
                Batal
              </Button>
              <Button type="button" disabled={submitting} onClick={handleConfirmQueue}>
                {submitting ? "Menyimpan..." : "Ya, Konfirmasi & Simpan"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal: Fuel */}
      {confirmFuel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold text-[#142B45]">
                Konfirmasi Ketersediaan BBM
              </h3>
              <button type="button" onClick={() => setConfirmFuel(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p>
                Simpan perubahan ketersediaan BBM untuk{" "}
                <strong className="text-[#142B45]">{confirmFuel.spbu.name}</strong>:
              </p>
              <div className="space-y-2 rounded-xl bg-[#F5F7FA] p-3.5">
                {confirmFuel.fuels.map((f) => (
                  <div key={f.fuel_type_id} className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#142B45]">{f.fuel_name}</span>
                    <span className="font-semibold text-[#00529C]">
                      {FUEL_STATUS_LABELS[f.status]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setConfirmFuel(null)}>
                Batal
              </Button>
              <Button type="button" disabled={submitting} onClick={handleConfirmFuel}>
                {submitting ? "Menyimpan..." : "Ya, Konfirmasi & Simpan"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
