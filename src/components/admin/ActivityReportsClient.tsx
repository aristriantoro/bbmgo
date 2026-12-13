"use client";

import { useCallback, useMemo, useState } from "react";
import { Activity, Clock, Droplets, Filter } from "lucide-react";
import { formatDateTimeID } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { FuelBadge, QueueBadge, RoleBadge } from "@/components/ui/status-badges";
import type {
  ActivityLogRecord,
  FuelHistoryRecord,
  QueueHistoryRecord,
  SafeUser,
  SpbuWithDetails,
} from "@/types/database";

export function ActivityReportsClient({
  queueHistory,
  fuelHistory,
  activityLogs,
  spbus,
  petugasList,
  initialPetugasId,
}: {
  queueHistory: QueueHistoryRecord[];
  fuelHistory: FuelHistoryRecord[];
  activityLogs: ActivityLogRecord[];
  spbus: SpbuWithDetails[];
  petugasList: SafeUser[];
  initialPetugasId?: string;
}) {
  const [tab, setTab] = useState<"queue" | "fuel" | "petugas" | "admin">("queue");
  const [spbuFilter, setSpbuFilter] = useState("all");
  const [petugasFilter, setPetugasFilter] = useState(initialPetugasId || "all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const matchesDate = useCallback(
    (iso: string) => {
      if (!dateFrom && !dateTo) return true;
      const d = iso.slice(0, 10);
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      return true;
    },
    [dateFrom, dateTo]
  );

  const filteredQueue = useMemo(
    () =>
      queueHistory.filter((h) => {
        if (spbuFilter !== "all" && String(h.spbu_id) !== spbuFilter) return false;
        if (petugasFilter !== "all" && String(h.changed_by) !== petugasFilter) return false;
        return matchesDate(h.created_at);
      }),
    [queueHistory, spbuFilter, petugasFilter, matchesDate]
  );

  const filteredFuel = useMemo(
    () =>
      fuelHistory.filter((h) => {
        if (spbuFilter !== "all" && String(h.spbu_id) !== spbuFilter) return false;
        if (petugasFilter !== "all" && String(h.changed_by) !== petugasFilter) return false;
        return matchesDate(h.created_at);
      }),
    [fuelHistory, spbuFilter, petugasFilter, matchesDate]
  );

  const filteredPetugasLogs = useMemo(
    () =>
      activityLogs.filter((l) => {
        if (l.user_role !== "petugas") return false;
        if (petugasFilter !== "all" && String(l.user_id) !== petugasFilter) return false;
        if (spbuFilter !== "all" && l.entity === "spbu" && String(l.entity_id) !== spbuFilter) {
          return false;
        }
        return matchesDate(l.created_at);
      }),
    [activityLogs, petugasFilter, spbuFilter, matchesDate]
  );

  const filteredAdminLogs = useMemo(
    () =>
      activityLogs.filter((l) => {
        if (l.user_role !== "admin") return false;
        if (spbuFilter !== "all" && l.entity === "spbu" && String(l.entity_id) !== spbuFilter) {
          return false;
        }
        return matchesDate(l.created_at);
      }),
    [activityLogs, spbuFilter, matchesDate]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B45]">Laporan &amp; Aktivitas Sistem</h1>
        <p className="mt-1 text-sm text-slate-600">
          Pantau riwayat perubahan status antrean, ketersediaan BBM, serta aktivitas petugas dan
          admin.
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
                Dari Tanggal
              </label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
                Sampai Tanggal
              </label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="h-9 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
                Filter SPBU
              </label>
              <Select
                value={spbuFilter}
                onChange={(e) => setSpbuFilter(e.target.value)}
                className="h-9 text-xs"
              >
                <option value="all">Semua SPBU</option>
                {spbus.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase text-slate-500">
                Filter Petugas
              </label>
              <Select
                value={petugasFilter}
                onChange={(e) => setPetugasFilter(e.target.value)}
                className="h-9 text-xs"
              >
                <option value="all">Semua Petugas / Admin</option>
                {petugasList.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.name} ({p.role})
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("queue")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tab === "queue"
              ? "bg-[#00529C] text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Clock className="h-4 w-4" />
          Riwayat Antrean ({filteredQueue.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("fuel")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tab === "fuel"
              ? "bg-[#00529C] text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Droplets className="h-4 w-4" />
          Riwayat BBM ({filteredFuel.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("petugas")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tab === "petugas"
              ? "bg-[#00529C] text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Activity className="h-4 w-4" />
          Aktivitas Petugas ({filteredPetugasLogs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("admin")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
            tab === "admin"
              ? "bg-[#00529C] text-white"
              : "bg-white text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Filter className="h-4 w-4" />
          Aktivitas Admin ({filteredAdminLogs.length})
        </button>
      </div>

      {/* Tab Content */}
      <Card>
        <CardContent className="overflow-x-auto p-0">
          {tab === "queue" && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">SPBU</th>
                  <th className="px-4 py-3">Status Lama</th>
                  <th className="px-4 py-3">Status Baru</th>
                  <th className="px-4 py-3">Sumber</th>
                  <th className="px-4 py-3">Diubah Oleh</th>
                  <th className="px-4 py-3">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQueue.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                      Tidak ada riwayat antrean yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filteredQueue.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-[#142B45]">{h.spbu_name}</td>
                      <td className="px-4 py-3">
                        {h.old_status ? <QueueBadge status={h.old_status} /> : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <QueueBadge status={h.new_status} />
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold uppercase text-slate-600">
                        {h.source}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#142B45]">
                        {h.changed_by_name}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDateTimeID(h.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {tab === "fuel" && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">SPBU</th>
                  <th className="px-4 py-3">Jenis BBM</th>
                  <th className="px-4 py-3">Status Lama</th>
                  <th className="px-4 py-3">Status Baru</th>
                  <th className="px-4 py-3">Diubah Oleh</th>
                  <th className="px-4 py-3">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFuel.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                      Tidak ada riwayat pembaruan BBM yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  filteredFuel.map((h) => (
                    <tr key={h.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-[#142B45]">{h.spbu_name}</td>
                      <td className="px-4 py-3 font-semibold text-[#00529C]">{h.fuel_name}</td>
                      <td className="px-4 py-3">
                        {h.old_status ? <FuelBadge status={h.old_status} /> : "-"}
                      </td>
                      <td className="px-4 py-3">
                        <FuelBadge status={h.new_status} />
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#142B45]">
                        {h.changed_by_name}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDateTimeID(h.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {(tab === "petugas" || tab === "admin") && (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Pengguna</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Aksi</th>
                  <th className="px-4 py-3">Deskripsi</th>
                  <th className="px-4 py-3">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(tab === "petugas" ? filteredPetugasLogs : filteredAdminLogs).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                      Tidak ada log aktivitas yang sesuai filter.
                    </td>
                  </tr>
                ) : (
                  (tab === "petugas" ? filteredPetugasLogs : filteredAdminLogs).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-[#142B45]">{log.user_name}</td>
                      <td className="px-4 py-3">
                        {log.user_role ? <RoleBadge role={log.user_role} /> : "-"}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold uppercase text-[#00529C]">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{log.description}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDateTimeID(log.created_at)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
