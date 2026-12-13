"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Save, Search } from "lucide-react";
import { toast } from "sonner";
import { formatDateTimeID, getDataFreshness } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FreshnessBadge, QueueBadge } from "@/components/ui/status-badges";
import type { QueueStatusType, SpbuWithDetails } from "@/types/database";

export function QueueManagerClient({
  initialSpbus,
}: {
  initialSpbus: SpbuWithDetails[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [statuses, setStatuses] = useState<Record<number, QueueStatusType>>(() => {
    const map: Record<number, QueueStatusType> = {};
    for (const s of initialSpbus) map[s.id] = s.queue_status;
    return map;
  });

  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialSpbus
      .filter((s) => {
        if (q) {
          const match =
            s.name.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            s.city.toLowerCase().includes(q);
          if (!match) return false;
        }
        if (statusFilter === "perlu_update") {
          return (
            s.queue_status === "belum_diketahui" ||
            getDataFreshness(s.queue_updated_at).isExpired
          );
        }
        if (statusFilter !== "all" && s.queue_status !== statusFilter) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ta = a.queue_updated_at ? new Date(a.queue_updated_at).getTime() : 0;
        const tb = b.queue_updated_at ? new Date(b.queue_updated_at).getTime() : 0;
        return ta - tb;
      });
  }, [initialSpbus, search, statusFilter]);

  async function handleSave(spbu: SpbuWithDetails) {
    const nextStatus = statuses[spbu.id];
    const ok = window.confirm(
      `Konfirmasi koreksi admin: ubah status antrean ${spbu.name} menjadi "${nextStatus.toUpperCase()}"? Perubahan ini akan dicatat di riwayat aktivitas.`
    );
    if (!ok) return;

    setSavingId(spbu.id);
    try {
      const res = await fetch("/api/queue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spbu_id: spbu.id, status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal memperbarui antrean.");
        return;
      }
      toast.success(`Koreksi status antrean ${spbu.name} berhasil disimpan.`);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B45]">Monitoring Antrean SPBU</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau status antrean, petugas terakhir yang memperbarui, dan kesegaran data. SPBU yang
          paling lama belum diperbarui ditampilkan paling atas.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kode SPBU..."
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-56 text-xs"
        >
          <option value="all">Semua Status ({initialSpbus.length})</option>
          <option value="perlu_update">Belum Diperbarui / Kedaluwarsa</option>
          <option value="sepi">Sepi</option>
          <option value="sedang">Sedang</option>
          <option value="padat">Padat</option>
          <option value="belum_diketahui">Belum Diketahui</option>
        </Select>
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">SPBU</th>
                <th className="px-4 py-3">Status &amp; Validitas</th>
                <th className="px-4 py-3">Petugas &amp; Waktu Update</th>
                <th className="px-4 py-3">Koreksi Admin</th>
                <th className="px-4 py-3 text-right">Simpan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.slice(0, 60).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#142B45]">{s.name}</p>
                    <p className="text-xs text-slate-500">
                      {s.code} &bull; {s.city}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <QueueBadge status={s.queue_status} />
                      <FreshnessBadge updatedAt={s.queue_updated_at} />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p className="font-semibold text-[#142B45]">
                      {s.queue_updated_by_name ?? "Belum ada petugas"}
                    </p>
                    <p className="text-slate-500">{formatDateTimeID(s.queue_updated_at)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Select
                      value={statuses[s.id]}
                      onChange={(e) =>
                        setStatuses((prev) => ({
                          ...prev,
                          [s.id]: e.target.value as QueueStatusType,
                        }))
                      }
                      className="h-9 w-40 text-xs"
                    >
                      <option value="sepi">Sepi</option>
                      <option value="sedang">Sedang</option>
                      <option value="padat">Padat</option>
                      <option value="belum_diketahui">Belum diketahui</option>
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      size="sm"
                      disabled={savingId === s.id}
                      onClick={() => handleSave(s)}
                    >
                      <Save className="h-3.5 w-3.5" />
                      {savingId === s.id ? "..." : "Koreksi"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
