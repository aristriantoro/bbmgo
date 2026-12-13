import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  MapPin,
  Navigation,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getReportsWithDetails, getSpbuById } from "@/lib/queries";
import { formatDateTimeID, REPORT_TYPE_LABELS } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FreshnessBadge,
  FuelBadge,
  OperationalBadge,
  OperatorBadge,
  QueueBadge,
} from "@/components/ui/status-badges";
import { MapPreviewWrapper } from "@/components/map/MapPreviewWrapper";

export const dynamic = "force-dynamic";

export default async function SpbuDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const spbuId = Number(id);
  if (!Number.isInteger(spbuId) || spbuId <= 0) notFound();

  const [user, spbu, verifiedReports] = await Promise.all([
    getSessionUser(),
    getSpbuById(spbuId),
    getReportsWithDetails({ spbuId, status: "diverifikasi", limit: 10 }),
  ]);

  if (!spbu) notFound();

  const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${spbu.latitude},${spbu.longitude}`;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA]">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb & Back */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Link href="/" className="hover:text-[#00529C]">
              Beranda
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/peta" className="hover:text-[#00529C]">
              Peta SPBU
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[#142B45]">{spbu.name}</span>
          </nav>

          <Link href="/peta">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Peta
            </Button>
          </Link>
        </div>

        {/* Header Card */}
        <Card className="mb-6 overflow-hidden">
          <div className="relative h-44 w-full sm:h-52">
            <img
              src="/images/spbu-dispenser.jpg"
              alt={`Area pengisian BBM ${spbu.name}`}
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/90 via-[#0B132B]/35 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center justify-between gap-2 text-white">
              <div className="flex flex-wrap items-center gap-2">
                <OperatorBadge verified={spbu.operator_verified} />
                <OperationalBadge status={spbu.operational_status} />
                <QueueBadge status={spbu.queue_status} />
                <FreshnessBadge updatedAt={spbu.queue_updated_at} />
              </div>
            </div>
          </div>
          <CardContent className="p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
                  {spbu.name}
                </h1>
                <p className="mt-1 text-sm font-medium text-slate-500">
                  Kode: {spbu.code} &bull; Sumber: {spbu.source}
                </p>
                <p className="mt-2 flex items-start gap-2 text-sm text-slate-700">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E31E24]" />
                  <span>
                    {spbu.address}, {spbu.district}, {spbu.city}, {spbu.province}
                  </span>
                </p>
                <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Pembaruan antrean terakhir: {formatDateTimeID(spbu.queue_updated_at)}
                </p>
                {spbu.queue_updated_by_name && (
                  <p className="mt-1 flex items-center gap-2 text-xs font-medium text-[#00529C]">
                    <UserCheck className="h-3.5 w-3.5" />
                    Diperbarui oleh Petugas: {spbu.queue_updated_by_name}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a href={gmapsUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="green" size="default">
                    <Navigation className="h-4 w-4" />
                    Navigasi Google Maps
                  </Button>
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Fuel Status */}
          <div className="space-y-6 lg:col-span-5">
            <Card>
              <CardHeader>
                <CardTitle>Ketersediaan BBM Pertamina</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {spbu.fuels.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    Belum ada data produk BBM untuk SPBU ini.
                  </p>
                ) : (
                  spbu.fuels.map((f) => (
                    <div
                      key={f.fuel_code}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F5F7FA] p-3.5"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#142B45]">
                          {f.fuel_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {f.provider} &bull; {formatDateTimeID(f.updated_at)}
                        </p>
                      </div>
                      <FuelBadge status={f.status} />
                    </div>
                  ))
                )}
                <p className="pt-1 text-xs text-slate-500">
                  Status &ldquo;Belum diketahui&rdquo; atau &ldquo;Data kedaluwarsa&rdquo; menandakan belum ada pembaruan terbaru dari petugas SPBU.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Laporan Terverifikasi Terbaru</CardTitle>
              </CardHeader>
              <CardContent>
                {verifiedReports.length === 0 ? (
                  <div className="rounded-xl bg-[#F5F7FA] p-6 text-center">
                    <ShieldCheck className="mx-auto h-8 w-8 text-slate-300" />
                    <p className="mt-2 text-sm font-semibold text-[#142B45]">
                      Belum ada laporan terverifikasi
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Jadilah yang pertama melaporkan kondisi SPBU ini.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {verifiedReports.map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-xl border border-slate-100 bg-[#F5F7FA] p-3.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#00529C]">
                            {REPORT_TYPE_LABELS[rep.report_type]}
                          </span>
                          <span className="text-slate-500">
                            {formatDateTimeID(rep.created_at)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-700">
                          {rep.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Location Map */}
          <div className="lg:col-span-7">
            <Card>
              <CardHeader>
                <CardTitle>Lokasi pada Peta</CardTitle>
              </CardHeader>
              <CardContent>
                <MapPreviewWrapper spbus={[spbu]} heightClass="h-[460px]" />
                <p className="mt-3 text-xs text-slate-500">
                  Koordinat: {spbu.latitude}, {spbu.longitude}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
