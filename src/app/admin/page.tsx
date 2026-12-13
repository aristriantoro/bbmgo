import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  getActivityLogs,
  getAllSpbusWithDetails,
  getPublicStats,
  getQueueHistoryList,
} from "@/lib/queries";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { formatDateTimeID, getDataFreshness } from "@/lib/utils";
import { AdminCharts } from "@/components/admin/AdminCharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QueueBadge } from "@/components/ui/status-badges";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [stats, spbus, petugasLogs, recentQueueHistory] = await Promise.all([
    getPublicStats(),
    getAllSpbusWithDetails({ includeInactive: false }),
    getActivityLogs({ limit: 8, role: "petugas" }),
    getQueueHistoryList({ limit: 8 }),
  ]);

  let totalPetugasAktif = 0;
  let totalUserTerdaftar = 0;

  if (isSupabaseConfigured()) {
    const supabase = getSupabaseAdmin();
    const [petugasRes, userRes] = await Promise.all([
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "petugas")
        .eq("is_active", true),
      supabase
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "user"),
    ]);
    totalPetugasAktif = petugasRes.count ?? 0;
    totalUserTerdaftar = userRes.count ?? 0;
  }

  const belumDiperbaruiCount = spbus.filter(
    (s) => s.queue_status === "belum_diketahui" || getDataFreshness(s.queue_updated_at).isExpired
  ).length;

  const queueData = [
    { name: "Sepi", count: stats.queueCounts.sepi, color: "#00A859" },
    { name: "Sedang", count: stats.queueCounts.sedang, color: "#F59E0B" },
    { name: "Padat", count: stats.queueCounts.padat, color: "#E31E24" },
    { name: "Belum Diketahui", count: stats.queueCounts.belum_diketahui, color: "#64748B" },
  ];

  const fuelCodes = [
    { code: "pertalite", name: "Pertalite" },
    { code: "pertamax", name: "Pertamax" },
    { code: "solar", name: "Solar" },
  ];

  const fuelData = fuelCodes.map((fc) => {
    let tersedia = 0;
    let terbatas = 0;
    let habis = 0;
    for (const s of spbus) {
      const f = s.fuels.find((x) => x.fuel_code === fc.code);
      if (f?.status === "tersedia") tersedia++;
      else if (f?.status === "terbatas") terbatas++;
      else if (f?.status === "habis") habis++;
    }
    return { name: fc.name, tersedia, terbatas, habis };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B132B]">Dashboard Admin</h1>
          <p className="mt-1 text-sm text-slate-500">
            Pemantauan menyeluruh SPBU, petugas operasional, antrean, dan ketersediaan BBM.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/petugas">
            <Button variant="outline" size="sm">
              <ShieldCheck className="h-4 w-4 text-[#00529C]" />
              Kelola Petugas
            </Button>
          </Link>
          <Link href="/admin/antrean">
            <Button variant="default" size="sm">
              <Clock className="h-4 w-4" />
              Monitoring Antrean
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards - 7 Core Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total SPBU</span>
              <MapPin className="h-4 w-4 text-[#00529C]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#142B45]">{stats.totalSpbu}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Petugas Aktif</span>
              <ShieldCheck className="h-4 w-4 text-[#00A859]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#142B45]">{totalPetugasAktif}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">User Terdaftar</span>
              <Users className="h-4 w-4 text-[#00529C]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#142B45]">{totalUserTerdaftar}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Antrean Sepi</span>
              <CheckCircle2 className="h-4 w-4 text-[#00A859]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#00A859]">
              {stats.queueCounts.sepi}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Antrean Sedang</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-amber-600">
              {stats.queueCounts.sedang}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Antrean Padat</span>
              <AlertTriangle className="h-4 w-4 text-[#E31E24]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#E31E24]">
              {stats.queueCounts.padat}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Perlu Pembaruan</span>
              <AlertTriangle className="h-4 w-4 text-slate-500" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-700">
              {belumDiperbaruiCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <AdminCharts queueData={queueData} fuelData={fuelData} />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Petugas Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#00529C]" />
              Aktivitas Terbaru Petugas
            </CardTitle>
            <Link
              href="/admin/riwayat-antrean"
              className="text-xs font-bold text-[#00529C] hover:underline"
            >
              Lihat Semua
            </Link>
          </CardHeader>
          <CardContent>
            {petugasLogs.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Belum ada aktivitas pembaruan dari petugas.
              </p>
            ) : (
              <div className="space-y-3">
                {petugasLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-2 rounded-xl bg-[#F5F7FA] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#142B45]">{log.user_name}</p>
                      <p className="text-xs text-slate-600">{log.description || log.action}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-500">
                      {formatDateTimeID(log.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Queue Changes */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#00A859]" />
              Pembaruan Antrean Terkini
            </CardTitle>
            <Link
              href="/admin/antrean"
              className="text-xs font-bold text-[#00529C] hover:underline"
            >
              Monitoring
            </Link>
          </CardHeader>
          <CardContent>
            {recentQueueHistory.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Belum ada riwayat pembaruan status antrean.
              </p>
            ) : (
              <div className="space-y-3">
                {recentQueueHistory.map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-col justify-between gap-2 rounded-xl bg-[#F5F7FA] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#142B45]">{h.spbu_name}</span>
                        <QueueBadge status={h.new_status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Oleh: <span className="font-semibold">{h.changed_by_name}</span> ({h.source})
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-500">
                      {formatDateTimeID(h.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
