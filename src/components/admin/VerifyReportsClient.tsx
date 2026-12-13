"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import { toast } from "sonner";
import { formatDateTimeID, REPORT_TYPE_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/input";
import { ReportStatusBadge } from "@/components/ui/status-badges";
import type { ReportWithDetails } from "@/types/database";

export function VerifyReportsClient({
  pendingReports,
}: {
  pendingReports: ReportWithDetails[];
}) {
  const router = useRouter();
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [applyMap, setApplyMap] = useState<Record<number, boolean>>({});
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  async function handleVerify(
    reportId: number,
    decision: "diverifikasi" | "ditolak"
  ) {
    const note = notes[reportId] ?? "";
    if (decision === "ditolak" && !note.trim()) {
      toast.error("Catatan penolakan wajib diisi.");
      return;
    }

    setSubmittingId(reportId);
    try {
      const res = await fetch(`/api/reports/${reportId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          note,
          apply_to_spbu: applyMap[reportId] ?? true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Gagal memproses verifikasi.");
        return;
      }
      toast.success(
        decision === "diverifikasi"
          ? "Laporan diverifikasi."
          : "Laporan ditolak."
      );
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B45]">
          Verifikasi Laporan
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Periksa bukti dan deskripsi laporan pengguna sebelum menyetujui atau menolak.
        </p>
      </div>

      {pendingReports.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#00A859]" />
            <p className="mt-3 text-base font-bold text-[#142B45]">
              Tidak ada laporan yang menunggu verifikasi
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Semua laporan masuk telah selesai ditinjau.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingReports.map((r) => {
            const canApply =
              r.report_type === "antrean_panjang" ||
              ((r.report_type === "bbm_habis" || r.report_type === "bbm_tersedia") &&
                r.fuel_type_id !== null);

            return (
              <Card key={r.id}>
                <CardContent className="p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row">
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-bold text-[#142B45]">
                          {r.spbu_name}
                        </span>
                        <ReportStatusBadge status={r.status} />
                      </div>
                      <p className="text-xs text-slate-500">
                        Pelapor: <strong>{r.user_name}</strong> ({r.user_email}) &bull;{" "}
                        {formatDateTimeID(r.created_at)}
                      </p>
                      <p className="text-xs font-bold text-[#00529C]">
                        {REPORT_TYPE_LABELS[r.report_type]}
                        {r.fuel_name ? ` • ${r.fuel_name}` : ""}
                      </p>
                      <p className="rounded-xl bg-[#F5F7FA] p-3 text-sm text-slate-700">
                        {r.description}
                      </p>
                      {r.photo_path && (
                        <a
                          href={`/api/reports/${r.id}/photo`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00529C] hover:underline"
                        >
                          Periksa Foto Bukti <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="w-full space-y-3 lg:w-80">
                      <Textarea
                        placeholder="Catatan verifikasi / alasan penolakan..."
                        value={notes[r.id] ?? ""}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [r.id]: e.target.value }))
                        }
                        className="min-h-[80px]"
                      />
                      {canApply && (
                        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#142B45]">
                          <input
                            type="checkbox"
                            checked={applyMap[r.id] ?? true}
                            onChange={(e) =>
                              setApplyMap((prev) => ({
                                ...prev,
                                [r.id]: e.target.checked,
                              }))
                            }
                            className="h-4 w-4 rounded"
                          />
                          Terapkan langsung ke status SPBU
                        </label>
                      )}
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="green"
                          size="sm"
                          disabled={submittingId === r.id}
                          onClick={() => handleVerify(r.id, "diverifikasi")}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Verifikasi
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={submittingId === r.id}
                          onClick={() => handleVerify(r.id, "ditolak")}
                        >
                          <XCircle className="h-4 w-4" />
                          Tolak
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
