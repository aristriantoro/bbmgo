"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { isWithinBandarLampung, SERVICE_AREA_LABEL } from "@/lib/geo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { OperationalBadge, OperatorBadge } from "@/components/ui/status-badges";
import type { SpbuWithDetails } from "@/types/database";

const CoordinatePickerDynamic = dynamic(
  () => import("@/components/map/CoordinatePicker").then((m) => m.CoordinatePicker),
  { ssr: false }
);

const PAGE_SIZE = 12;

export function SpbuManagerClient({
  initialSpbus,
}: {
  initialSpbus: SpbuWithDetails[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [verifiedFilter, setVerifiedFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "code" | "district">("name");
  const [page, setPage] = useState(1);

  const [editing, setEditing] = useState<SpbuWithDetails | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<SpbuWithDetails | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [province, setProvince] = useState("Lampung");
  const [city, setCity] = useState("Bandar Lampung");
  const [district, setDistrict] = useState("");
  const [latitude, setLatitude] = useState(-5.420);
  const [longitude, setLongitude] = useState(105.262);
  const [operatorName, setOperatorName] = useState("Pertamina");
  const [operatorVerified, setOperatorVerified] = useState(true);
  const [operationalStatus, setOperationalStatus] = useState("operasional");
  const [isActive, setIsActive] = useState(true);

  const districts = useMemo(
    () => Array.from(new Set(initialSpbus.map((s) => s.district))).sort(),
    [initialSpbus]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialSpbus
      .filter((s) => {
        if (districtFilter !== "all" && s.district !== districtFilter) return false;
        if (verifiedFilter === "verified" && !s.operator_verified) return false;
        if (verifiedFilter === "unverified" && s.operator_verified) return false;
        if (q) {
          return (
            s.name.toLowerCase().includes(q) ||
            s.code.toLowerCase().includes(q) ||
            s.address.toLowerCase().includes(q) ||
            s.district.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => a[sortBy].localeCompare(b[sortBy]));
  }, [initialSpbus, search, districtFilter, verifiedFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function openCreate() {
    setEditing(null);
    setCode("");
    setName("");
    setAddress("");
    setProvince("Lampung");
    setCity("Bandar Lampung");
    setDistrict("");
    setLatitude(-5.4295);
    setLongitude(105.261);
    setOperatorName("Pertamina");
    setOperatorVerified(true);
    setOperationalStatus("operasional");
    setIsActive(true);
    setCreating(true);
  }

  function openEdit(s: SpbuWithDetails) {
    setCreating(false);
    setEditing(s);
    setCode(s.code);
    setName(s.name);
    setAddress(s.address);
    setProvince(s.province);
    setCity(s.city);
    setDistrict(s.district);
    setLatitude(s.latitude);
    setLongitude(s.longitude);
    setOperatorName(s.operator_name || "");
    setOperatorVerified(s.operator_verified);
    setOperationalStatus(s.operational_status);
    setIsActive(s.is_active);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!isWithinBandarLampung(latitude, longitude)) {
      toast.error("Lokasi SPBU harus berada di wilayah Kota Bandar Lampung.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code,
        name,
        address,
        province: "Lampung",
        city: "Bandar Lampung",
        district,
        latitude,
        longitude,
        operator_name: operatorName || null,
        operator_verified: operatorVerified,
        operational_status: operationalStatus,
        is_active: isActive,
      };
      const url = editing ? `/api/spbu/${editing.id}` : "/api/spbu";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal menyimpan SPBU.");
        return;
      }
      toast.success(editing ? "SPBU berhasil diperbarui." : "SPBU baru berhasil ditambahkan.");
      setEditing(null);
      setCreating(false);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/spbu/${deleting.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal menghapus SPBU.");
        return;
      }
      toast.success("SPBU berhasil dihapus.");
      setDeleting(null);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B132B]">
            Manajemen SPBU Bandar Lampung
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola {initialSpbus.length} titik lokasi SPBU di Kota Bandar Lampung.{" "}
            <span className="font-semibold text-[#0054A6]">{SERVICE_AREA_LABEL}</span>
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Tambah SPBU
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama, kode, atau alamat SPBU..."
                className="pl-9"
              />
            </div>
            <div className="md:col-span-3">
              <Select
                value={districtFilter}
                onChange={(e) => {
                  setDistrictFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Semua Kecamatan (Bandar Lampung)</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select
                value={verifiedFilter}
                onChange={(e) => {
                  setVerifiedFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">Semua Status</option>
                <option value="verified">Pertamina Terverifikasi</option>
                <option value="unverified">Belum Terverifikasi</option>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "name" | "code" | "district")}
              >
                <option value="name">Urut: Nama</option>
                <option value="code">Urut: Kode</option>
                <option value="district">Urut: Kecamatan</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Kode &amp; Nama SPBU</th>
                <th className="px-4 py-3">Wilayah</th>
                <th className="px-4 py-3">Verifikasi</th>
                <th className="px-4 py-3">Operasional</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#142B45]">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.code}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p className="font-semibold text-[#142B45]">{s.city}</p>
                    <p>{s.district}</p>
                  </td>
                  <td className="px-4 py-3">
                    <OperatorBadge verified={s.operator_verified} />
                  </td>
                  <td className="px-4 py-3">
                    <OperationalBadge status={s.operational_status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setDeleting(s)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
            <span>
              Halaman {page} dari {totalPages} ({filtered.length} SPBU)
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Sebelumnya
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Create / Edit Modal */}
      {(creating || editing) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-[#142B45]">
                {editing ? `Edit SPBU: ${editing.name}` : "Tambah SPBU Baru"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Kode SPBU</label>
                  <Input value={code} onChange={(e) => setCode(e.target.value)} required />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Nama SPBU</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-600">Alamat Lengkap</label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} required />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Provinsi</label>
                  <Input value={province} readOnly className="bg-slate-50 text-slate-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Kota</label>
                  <Input value={city} readOnly className="bg-slate-50 text-slate-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Kecamatan</label>
                  <Input
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="Contoh: Kedaton"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Latitude</label>
                  <Input
                    type="number"
                    step="0.0000001"
                    value={latitude}
                    onChange={(e) => setLatitude(Number(e.target.value))}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Longitude</label>
                  <Input
                    type="number"
                    step="0.0000001"
                    value={longitude}
                    onChange={(e) => setLongitude(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <CoordinatePickerDynamic
                latitude={latitude}
                longitude={longitude}
                onChange={(lat, lng) => {
                  setLatitude(lat);
                  setLongitude(lng);
                }}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">Operator</label>
                  <Input
                    value={operatorName}
                    onChange={(e) => setOperatorName(e.target.value)}
                    placeholder="Pertamina"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    Status Operasional
                  </label>
                  <Select
                    value={operationalStatus}
                    onChange={(e) => setOperationalStatus(e.target.value)}
                  >
                    <option value="operasional">Operasional</option>
                    <option value="tutup_sementara">Tutup Sementara</option>
                    <option value="belum_diketahui">Belum Diketahui</option>
                  </Select>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#142B45]">
                  <input
                    type="checkbox"
                    checked={operatorVerified}
                    onChange={(e) => setOperatorVerified(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  Terverifikasi Pertamina
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#142B45]">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  SPBU Aktif Ditampilkan
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setCreating(false);
                    setEditing(null);
                  }}
                >
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan SPBU"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#142B45]">Konfirmasi Hapus SPBU</h3>
            <p className="mt-2 text-sm text-slate-600">
              Yakin ingin menghapus <strong>{deleting.name}</strong> ({deleting.code})? Tindakan ini juga menghapus riwayat antrean dan laporan terkait.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleting(null)}>
                Batal
              </Button>
              <Button variant="destructive" onClick={confirmDelete} disabled={saving}>
                {saving ? "Menghapus..." : "Ya, Hapus"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
