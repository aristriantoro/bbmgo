import Link from "next/link";
import { CheckSquare, ExternalLink } from "lucide-react";
import { getReportsWithDetails } from "@/lib/queries";
import { formatDateTimeID, REPORT_TYPE_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ReportStatusBadge } from "@/components/ui/status-badges";

export const dynamic = "force-dynamic";

export default async function AdminLaporanPage() {
  const reports = await getReportsWithDetails();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#142B45]">Manajemen Laporan</h1>
          <p className="mt-1 text-sm text-slate-600">
            Seluruh laporan kondisi SPBU yang dikirim oleh pengguna.
          </p>
        </div>
        <Link href="/admin/verifikasi">
          <Button variant="default" size="sm">
            <CheckSquare className="h-4 w-4" />
            Buka Antrean Verifikasi
          </Button>
        </Link>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-slate-500">
            Belum ada laporan pengguna di database.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">SPBU &amp; Pelapor</th>
                  <th className="px-4 py-3">Jenis &amp; Deskripsi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3 text-right">Bukti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#142B45]">{r.spbu_name}</p>
                      <p className="text-xs text-slate-500">
                        {r.user_name} ({r.user_email})
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-bold text-[#00529C]">
                        {REPORT_TYPE_LABELS[r.report_type]}
                        {r.fuel_name ? ` • ${r.fuel_name}` : ""}
                      </p>
                      <p className="mt-0.5 max-w-md text-xs text-slate-600">
                        {r.description}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <ReportStatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateTimeID(r.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs">
                      {r.photo_path ? (
                        <a
                          href={`/api/reports/${r.id}/photo`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#00529C] hover:underline"
                        >
                          Foto <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
