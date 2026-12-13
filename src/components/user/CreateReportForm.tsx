"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Send, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, Textarea } from "@/components/ui/input";
import type { FuelTypeRecord, SpbuWithDetails } from "@/types/database";

export function CreateReportForm({
  spbus,
  fuelTypes,
  defaultSpbuId,
}: {
  spbus: SpbuWithDetails[];
  fuelTypes: FuelTypeRecord[];
  defaultSpbuId?: number;
}) {
  const router = useRouter();
  const [spbuId, setSpbuId] = useState(
    defaultSpbuId ? String(defaultSpbuId) : spbus[0]?.id ? String(spbus[0].id) : ""
  );
  const [reportType, setReportType] = useState("antrean_panjang");
  const [fuelTypeId, setFuelTypeId] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!spbuId) {
      toast.error("Pilih SPBU terlebih dahulu.");
      return;
    }
    if (description.trim().length < 10) {
      toast.error("Deskripsi laporan minimal 10 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("spbu_id", spbuId);
      formData.append("report_type", reportType);
      if (fuelTypeId) formData.append("fuel_type_id", fuelTypeId);
      formData.append("description", description.trim());
      if (photo) formData.append("photo", photo);

      const res = await fetch("/api/reports", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal mengirim laporan.");
        return;
      }

      toast.success("Laporan berhasil dikirim dan menunggu verifikasi admin.");
      router.push("/dashboard/riwayat");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Kirim Laporan Kondisi SPBU</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Pilih SPBU
            </label>
            <Select value={spbuId} onChange={(e) => setSpbuId(e.target.value)} required>
              <option value="">-- Pilih SPBU --</option>
              {spbus.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code}) — {s.city}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Jenis Laporan
              </label>
              <Select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
              >
                <option value="antrean_panjang">Antrean Panjang</option>
                <option value="bbm_habis">BBM Habis</option>
                <option value="bbm_tersedia">BBM Tersedia</option>
                <option value="kemacetan">Kemacetan Sekitar SPBU</option>
                <option value="lainnya">Lainnya</option>
              </Select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Produk BBM Pertamina (Opsional)
              </label>
              <Select
                value={fuelTypeId}
                onChange={(e) => setFuelTypeId(e.target.value)}
              >
                <option value="">Tidak spesifik / Umum</option>
                {fuelTypes.map((ft) => (
                  <option key={ft.id} value={ft.id}>
                    {ft.name} (Pertamina)
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Deskripsi Kondisi Lapangan
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan kondisi antrean atau ketersediaan BBM yang Anda lihat di SPBU..."
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Foto Bukti (Opsional, Maks 2 MB, JPG/PNG/WEBP)
            </label>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-[#F5F7FA] p-4 text-sm text-slate-600 hover:border-[#00529C]">
              <Upload className="h-5 w-5 text-[#00529C]" />
              <span>{photo ? photo.name : "Pilih file foto dari perangkat Anda"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div className="pt-2">
            <Button type="submit" size="lg" disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim..." : "Kirim Laporan"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
