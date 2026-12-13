import { getSessionUser } from "@/lib/auth";
import { getFuelHistoryList, getQueueHistoryList } from "@/lib/queries";
import { formatDateTimeID } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FuelBadge, QueueBadge } from "@/components/ui/status-badges";

export const dynamic = "force-dynamic";

export default async function PetugasRiwayatPage() {
  const user = (await getSessionUser())!;
  const [queueHistory, fuelHistory] = await Promise.all([
    getQueueHistoryList({ changedBy: user.id, limit: 100 }),
    getFuelHistoryList({ changedBy: user.id, limit: 100 }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B45]">Riwayat Pembaruan Saya</h1>
        <p className="mt-1 text-sm text-slate-600">
          Catatan seluruh pembaruan status antrean dan ketersediaan BBM yang Anda kirim.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Status Antrean ({queueHistory.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">SPBU</th>
                <th className="px-4 py-3">Status Sebelumnya</th>
                <th className="px-4 py-3">Status Terbaru</th>
                <th className="px-4 py-3">Waktu Pembaruan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queueHistory.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-sm text-slate-500">
                    Belum ada riwayat pembaruan antrean.
                  </td>
                </tr>
              ) : (
                queueHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-[#142B45]">{h.spbu_name}</td>
                    <td className="px-4 py-3">
                      {h.old_status ? <QueueBadge status={h.old_status} /> : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <QueueBadge status={h.new_status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateTimeID(h.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Ketersediaan BBM ({fuelHistory.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F5F7FA] text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">SPBU</th>
                <th className="px-4 py-3">Jenis BBM</th>
                <th className="px-4 py-3">Status Sebelumnya</th>
                <th className="px-4 py-3">Status Terbaru</th>
                <th className="px-4 py-3">Waktu Pembaruan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fuelHistory.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                    Belum ada riwayat pembaruan BBM.
                  </td>
                </tr>
              ) : (
                fuelHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-bold text-[#142B45]">{h.spbu_name}</td>
                    <td className="px-4 py-3 font-semibold text-[#00529C]">{h.fuel_name}</td>
                    <td className="px-4 py-3">
                      {h.old_status ? <FuelBadge status={h.old_status} /> : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <FuelBadge status={h.new_status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateTimeID(h.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
