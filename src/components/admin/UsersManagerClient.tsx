"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound, Plus, ShieldAlert, UserCheck, X } from "lucide-react";
import { toast } from "sonner";
import { formatDateTimeID } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { RoleBadge } from "@/components/ui/status-badges";
import type { SafeUser, UserRole } from "@/types/database";

export function UsersManagerClient({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: SafeUser[];
  currentAdminId: number;
}) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [resetTarget, setResetTarget] = useState<SafeUser | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const [roleFilter, setRoleFilter] = useState<"all" | UserRole>("all");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("user");
  const [saving, setSaving] = useState(false);

  const visibleUsers = initialUsers.filter((u) =>
    roleFilter === "all" ? true : u.role === roleFilter
  );

  async function toggleActive(u: SafeUser) {
    try {
      const res = await fetch(`/api/users/${u.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !u.is_active }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal mengubah status akun.");
        return;
      }
      toast.success(
        !u.is_active ? "Akun diaktifkan kembali." : "Akun dinonaktifkan."
      );
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${resetTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reset_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal mereset password.");
        return;
      }
      toast.success(`Password untuk ${resetTarget.email} berhasil direset.`);
      setResetTarget(null);
      setNewPassword("");
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, password, role }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal menambah akun.");
        return;
      }
      toast.success("Akun baru berhasil dibuat.");
      setCreating(false);
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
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
          <h1 className="text-2xl font-extrabold text-[#142B45]">
            Manajemen User &amp; Akun
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola akun masyarakat (user), petugas, dan administrator.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as "all" | UserRole)}
            className="h-9 w-40 text-xs"
          >
            <option value="all">Semua Role</option>
            <option value="user">User (Masyarakat)</option>
            <option value="petugas">Petugas SPBU</option>
            <option value="admin">Administrator</option>
          </Select>
          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" />
            Tambah Akun
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Nama &amp; Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Login Terakhir</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#142B45]">{u.name}</p>
                    <p className="text-xs text-slate-500">
                      {u.email} {u.phone ? `• ${u.phone}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <RoleBadge role={u.role} />
                  </td>
                  <td className="px-4 py-3">
                    {u.is_active ? (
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
                    {formatDateTimeID(u.last_login_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setResetTarget(u);
                          setNewPassword("");
                        }}
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                      </Button>
                      {u.id !== currentAdminId && (
                        <Button
                          size="sm"
                          variant={u.is_active ? "destructive" : "green"}
                          onClick={() => toggleActive(u)}
                        >
                          {u.is_active ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Create Modal */}
      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-[#142B45]">Tambah Akun Baru</h2>
              <button type="button" onClick={() => setCreating(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="mt-4 space-y-3">
              <Input
                placeholder="Nama lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                type="email"
                placeholder="Email"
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
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                <option value="user">Masyarakat (User)</option>
                <option value="petugas">Petugas SPBU</option>
                <option value="admin">Administrator (Admin)</option>
              </Select>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-extrabold text-[#142B45]">
              Reset Password: {resetTarget.name}
            </h2>
            <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
              <Input
                type="password"
                placeholder="Password baru (minimal 8 karakter)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setResetTarget(null)}>
                  Batal
                </Button>
                <Button type="submit" disabled={saving}>
                  {saving ? "Menyimpan..." : "Reset Password"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
