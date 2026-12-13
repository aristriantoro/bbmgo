"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Edit3,
  History,
  MapPin,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatDateTimeID } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { PetugasWithAssignments, SpbuWithDetails } from "@/types/database";

export function PetugasManagerClient({
  initialPetugas,
  allSpbus,
}: {
  initialPetugas: PetugasWithAssignments[];
  allSpbus: SpbuWithDetails[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PetugasWithAssignments | null>(null);
  const [assigning, setAssigning] = useState<PetugasWithAssignments | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PetugasWithAssignments | null>(null);

  // Create form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [selectedSpbuIds, setSelectedSpbuIds] = useState<number[]>([]);
  const [spbuSearch, setSpbuSearch] = useState("");
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPassword, setEditPassword] = useState("");

  const filteredPetugas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialPetugas;
    return initialPetugas.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.assigned_spbus.some((s) => s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q))
    );
  }, [initialPetugas, search]);

  const filteredSpbuOptions = useMemo(() => {
    const q = spbuSearch.trim().toLowerCase();
    if (!q) return allSpbus;
    return allSpbus.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
    );
  }, [allSpbus, spbuSearch]);

  function toggleSpbuSelection(spbuId: number) {
    setSelectedSpbuIds((prev) =>
      prev.includes(spbuId) ? prev.filter((id) => id !== spbuId) : [...prev, spbuId]
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/petugas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          spbu_ids: selectedSpbuIds,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal membuat akun petugas.");
        return;
      }
      toast.success("Akun petugas berhasil dibuat.");
      setCreating(false);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      setSelectedSpbuIds([]);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  function openEdit(p: PetugasWithAssignments) {
    setEditing(p);
    setEditName(p.name);
    setEditEmail(p.email);
    setEditPhone(p.phone ?? "");
    setEditPassword("");
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: editName,
        email: editEmail,
        phone: editPhone,
      };
      if (editPassword.trim()) {
        payload.reset_password = editPassword;
      }
      const res = await fetch(`/api/users/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal memperbarui akun petugas.");
        return;
      }
      toast.success("Data petugas berhasil diperbarui.");
      setEditing(null);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  function openAssign(p: PetugasWithAssignments) {
    setAssigning(p);
    setSelectedSpbuIds(p.assigned_spbus.map((s) => s.id));
    setSpbuSearch("");
  }

  async function handleSaveAssignments() {
    if (!assigning) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/petugas/${assigning.id}/assignments`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spbu_ids: selectedSpbuIds }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal menyimpan penugasan SPBU.");
        return;
      }
      toast.success(`Penugasan ${selectedSpbuIds.length} SPBU untuk ${assigning.name} disimpan.`);
      setAssigning(null);
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(p: PetugasWithAssignments) {
    try {
      const res = await fetch(`/api/users/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !p.is_active }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal mengubah status petugas.");
        return;
      }
      toast.success(
        !p.is_active ? "Akun petugas diaktifkan kembali." : "Akun petugas dinonaktifkan."
      );
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal menghapus akun petugas.");
        return;
      }
      toast.success(`Akun petugas ${deleteTarget.name} berhasil dihapus.`);
      setDeleteTarget(null);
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
          <h1 className="text-2xl font-extrabold text-[#142B45]">Manajemen Petugas SPBU</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola akun petugas operasional dan tetapkan SPBU yang menjadi tanggung jawabnya.
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedSpbuIds([]);
            setSpbuSearch("");
            setCreating(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Tambah Petugas
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama petugas, email, atau SPBU..."
          className="pl-9"
        />
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Petugas</th>
                <th className="px-4 py-3">SPBU Ditugaskan</th>
                <th className="px-4 py-3">Total Pembaruan</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Login Terakhir</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPetugas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                    Belum ada akun petugas. Klik &ldquo;Tambah Petugas&rdquo; untuk membuat akun baru.
                  </td>
                </tr>
              ) : (
                filteredPetugas.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#142B45]">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.email} {p.phone ? `• ${p.phone}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {p.assigned_spbus.length === 0 ? (
                        <span className="text-xs italic text-amber-600">Belum ada penugasan</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {p.assigned_spbus.slice(0, 3).map((s) => (
                            <span
                              key={s.id}
                              className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#00529C]"
                            >
                              {s.name}
                            </span>
                          ))}
                          {p.assigned_spbus.length > 3 && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                              +{p.assigned_spbus.length - 3} lagi
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#142B45]">
                      {p.total_updates ?? 0}x
                    </td>
                    <td className="px-4 py-3">
                      {p.is_active ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#00A859]">
                          <UserCheck className="h-3.5 w-3.5" /> Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-[#E31E24]">
                          <ShieldAlert className="h-3.5 w-3.5" /> Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateTimeID(p.last_login_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openAssign(p)}
                          title="Atur Penugasan SPBU"
                        >
                          <MapPin className="h-3.5 w-3.5 text-[#00529C]" />
                          Tugas SPBU
                        </Button>
                        <Link href={`/admin/riwayat-antrean?petugasId=${p.id}`}>
                          <Button size="sm" variant="outline" title="Riwayat Pembaruan">
                            <History className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(p)}
                          title="Edit Petugas"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant={p.is_active ? "outline" : "green"}
                          onClick={() => toggleActive(p)}
                        >
                          {p.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteTarget(p)}
                          title="Hapus Petugas"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Create Petugas Modal */}
      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-[#142B45]">Tambah Akun Petugas</h2>
              <button type="button" onClick={() => setCreating(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <Input
                placeholder="Nama lengkap petugas"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                type="email"
                placeholder="Email petugas"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                placeholder="Nomor telepon (opsional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                type="password"
                placeholder="Password (minimal 8 karakter)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <div className="rounded-xl border border-slate-200 p-3">
                <p className="mb-2 text-xs font-bold uppercase text-slate-600">
                  Penugasan SPBU ({selectedSpbuIds.length} dipilih)
                </p>
                <Input
                  placeholder="Cari SPBU..."
                  value={spbuSearch}
                  onChange={(e) => setSpbuSearch(e.target.value)}
                  className="mb-2 h-8 text-xs"
                />
                <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                  {filteredSpbuOptions.map((s) => (
                    <label
                      key={s.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 text-xs hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSpbuIds.includes(s.id)}
                        onChange={() => toggleSpbuSelection(s.id)}
                        className="rounded border-slate-300"
                      />
                      <span className="font-semibold text-[#142B45]">{s.name}</span>
                      <span className="text-slate-400">({s.code})</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan Petugas"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Petugas Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-[#142B45]">Edit Akun Petugas</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleEdit} className="mt-4 space-y-3">
              <Input
                placeholder="Nama lengkap"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
              <Input
                type="email"
                placeholder="Email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                required
              />
              <Input
                placeholder="Nomor telepon"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
              />
              <Input
                type="password"
                placeholder="Password baru (kosongkan jika tidak diubah)"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign SPBU Modal */}
      {assigning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#142B45]">
                  Penugasan SPBU: {assigning.name}
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih satu atau beberapa SPBU yang menjadi tanggung jawab petugas ini.
                </p>
              </div>
              <button type="button" onClick={() => setAssigning(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <Input
                placeholder="Cari nama, kode, atau kota SPBU..."
                value={spbuSearch}
                onChange={(e) => setSpbuSearch(e.target.value)}
              />
              <div className="max-h-72 space-y-1.5 overflow-y-auto rounded-xl border border-slate-200 p-3">
                {filteredSpbuOptions.map((s) => (
                  <label
                    key={s.id}
                    className="flex cursor-pointer items-center justify-between rounded-lg p-2 text-xs hover:bg-slate-50"
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={selectedSpbuIds.includes(s.id)}
                        onChange={() => toggleSpbuSelection(s.id)}
                        className="rounded border-slate-300"
                      />
                      <div>
                        <p className="font-bold text-[#142B45]">{s.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {s.code} &bull; {s.district}, {s.city}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold text-slate-600">
                  {selectedSpbuIds.length} SPBU dipilih
                </span>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setAssigning(null)}>
                    Batal
                  </Button>
                  <Button type="button" disabled={saving} onClick={handleSaveAssignments}>
                    {saving ? "Menyimpan..." : "Simpan Penugasan"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Safe Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-[#142B45]">
              Hapus Akun Petugas?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Anda akan menghapus akun <strong>{deleteTarget.name}</strong> ({deleteTarget.email}).
              Riwayat pembaruan antrean/BBM yang pernah dibuat tetap tersimpan di sistem demi
              integritas audit.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
                Batal
              </Button>
              <Button type="button" variant="destructive" disabled={saving} onClick={handleDelete}>
                {saving ? "Menghapus..." : "Ya, Hapus Akun"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
