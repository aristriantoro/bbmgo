import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Droplets,
  Fuel,
  MapPin,
  Navigation,
  ShieldCheck,
  Users,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getAllSpbusWithDetails, getPublicStats } from "@/lib/queries";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FadeIn, ScrollReveal } from "@/components/ui/motion";
import { MapPreviewWrapper } from "@/components/map/MapPreviewWrapper";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, stats, spbus] = await Promise.all([
    getSessionUser(),
    getPublicStats(),
    getAllSpbusWithDetails(),
  ]);

  const fuelCards = [
    {
      name: "Pertalite",
      ron: "RON 90",
      provider: "Pertamina",
      color: "border-t-[#00A859]",
      badgeBg: "bg-emerald-50 text-[#00A859]",
      desc: "Bahan bakar bensin harian yang hemat dan ramah untuk kendaraan bermotor serta mobil penumpang.",
      availableCount: stats.fuelAvailableCounts.pertalite ?? 0,
    },
    {
      name: "Pertamax",
      ron: "RON 92",
      provider: "Pertamina",
      color: "border-t-[#00529C]",
      badgeBg: "bg-blue-50 text-[#00529C]",
      desc: "Bahan bakar bensin beroktan tinggi dengan aditif pembersih mesin untuk performa optimal.",
      availableCount: stats.fuelAvailableCounts.pertamax ?? 0,
    },
    {
      name: "Solar",
      ron: "CN 48 / Biosolar",
      provider: "Pertamina",
      color: "border-t-[#E31E24]",
      badgeBg: "bg-red-50 text-[#E31E24]",
      desc: "Bahan bakar diesel Pertamina untuk kendaraan niaga, logistik, dan mesin diesel.",
      availableCount: stats.fuelAvailableCounts.solar ?? 0,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA]">
      <Navbar user={user} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-white pb-16 pt-10 sm:pb-24 sm:pt-16">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-[#00529C]/[0.04] to-transparent" />
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <FadeIn className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#00529C]/20 bg-[#00529C]/5 px-3.5 py-1.5 text-xs font-bold text-[#00529C]">
                <span className="h-2 w-2 rounded-full bg-[#00A859]" />
                Platform Informasi SPBU Pertamina
              </div>
              <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-[#142B45] sm:text-5xl">
                Temukan SPBU Lebih Mudah dengan{" "}
                <span className="text-[#E31E24]">BBM</span>
                <span className="text-[#00529C]">GO</span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Temukan lokasi SPBU, pantau kondisi antrean, dan lihat informasi
                ketersediaan BBM Pertamina dalam satu platform.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link href="/peta">
                  <Button size="lg" variant="default" className="gap-2">
                    <Compass className="h-5 w-5" />
                    Jelajahi SPBU
                  </Button>
                </Link>
                <Link href="#preview-peta">
                  <Button size="lg" variant="outline" className="gap-2">
                    <MapPin className="h-5 w-5 text-[#E31E24]" />
                    Lihat Peta
                  </Button>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-6 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#00A859]" /> Data Lokasi Nyata (OpenStreetMap)
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#00529C]" /> Khusus Produk Pertamina
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#E31E24]" /> Pembaruan Resmi Petugas SPBU
                </span>
              </div>
            </FadeIn>

            <FadeIn delay={0.1} className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-[#F5F7FA] p-3 shadow-card">
                <Image
                  src="/images/hero-spbu.svg"
                  alt="Ilustrasi SPBU modern BBMGO dengan pompa BBM dan kendaraan"
                  width={800}
                  height={540}
                  className="h-auto w-full rounded-2xl"
                  priority
                />
              </div>
            </FadeIn>
          </div>
        </section>

        {/* 1. STATISTIK SPBU (DARI DATABASE) */}
        <section className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="border-l-4 border-l-[#00529C]">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total SPBU Terdata
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#142B45]">
                      {stats.totalSpbu}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {stats.verifiedPertaminaSpbu} terverifikasi Pertamina
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00529C]/10 text-[#00529C]">
                    <MapPin className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#00A859]">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Antrean Sepi
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#00A859]">
                      {stats.queueCounts.sepi}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Sedang: {stats.queueCounts.sedang} &bull; Padat: {stats.queueCounts.padat}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00A859]/10 text-[#00A859]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#E31E24]">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Status Belum Diketahui
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#142B45]">
                      {stats.queueCounts.belum_diketahui}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Menunggu pembaruan admin / laporan
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E31E24]/10 text-[#E31E24]">
                    <Fuel className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-[#142B45]">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Laporan Terverifikasi
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#142B45]">
                      {stats.verifiedReports}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Dari total {stats.totalReports} laporan masuk
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#142B45]/10 text-[#142B45]">
                    <Users className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollReveal>
        </section>

        {/* 2. CARA KERJA BBMGO */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#00529C]">
                Alur Sederhana
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[#142B45] sm:text-3xl">
                Cara Kerja BBMGO
              </h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
                Informasi SPBU disajikan secara jujur berdasarkan data peta nyata,
                pembaruan petugas admin, dan laporan pengguna yang telah diverifikasi.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Cari Lokasi SPBU",
                  desc: "Buka Peta SPBU atau halaman Rekomendasi untuk melihat SPBU terdekat dari lokasi Anda.",
                  icon: MapPin,
                  accent: "bg-[#00529C] text-white",
                },
                {
                  step: "02",
                  title: "Pantau Antrean & BBM",
                  desc: "Lihat status antrean (Sepi, Sedang, Padat) dan ketersediaan Pertalite, Pertamax, atau Solar.",
                  icon: Droplets,
                  accent: "bg-[#00A859] text-white",
                },
                {
                  step: "03",
                  title: "Navigasi & Laporkan",
                  desc: "Gunakan navigasi Google Maps langsung ke SPBU atau kirim laporan kondisi lapangan untuk diverifikasi admin.",
                  icon: Navigation,
                  accent: "bg-[#E31E24] text-white",
                },
              ].map((item) => (
                <Card key={item.step} className="group hover:-translate-y-1 hover:shadow-card transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.accent}`}>
                        <item.icon className="h-5 w-5" />
                      </div>
                      <span className="text-2xl font-black text-slate-200">{item.step}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#142B45]">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollReveal>
        </section>

        {/* 3. INFORMASI BBM PERTAMINA */}
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#E31E24]">
                    Produk Resmi Pertamina
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-[#142B45] sm:text-3xl">
                    Informasi BBM Pertamina
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    BBMGO hanya menampilkan tiga produk utama resmi Pertamina.
                  </p>
                </div>
                <Link href="/rekomendasi">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    Cari Rekomendasi BBM <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {fuelCards.map((fuel) => (
                  <Card key={fuel.name} className={`border-t-4 ${fuel.color}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${fuel.badgeBg}`}>
                          {fuel.provider} &bull; {fuel.ron}
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-extrabold text-[#142B45]">{fuel.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{fuel.desc}</p>
                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                        <span className="text-slate-500">SPBU terverifikasi tersedia:</span>
                        <span className="font-bold text-[#142B45]">
                          {fuel.availableCount} SPBU
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* 4. PREVIEW PETA SPBU */}
        <section id="preview-peta" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#00A859]">
                  Peta Interaktif
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-[#142B45] sm:text-3xl">
                  Preview Peta SPBU
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Menampilkan {spbus.length} titik lokasi SPBU dari database. Klik marker untuk melihat detail &amp; navigasi.
                </p>
              </div>
              <Link href="/peta">
                <Button variant="default" className="gap-2">
                  Buka Peta Lengkap <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <MapPreviewWrapper spbus={spbus} heightClass="h-[440px]" />
          </ScrollReveal>
        </section>

        {/* 5. KEUNGGULAN BBMGO + GALERI VISUAL */}
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-soft">
                    <Image
                      src="/images/fuel-car.jpg"
                      alt="Pengisian BBM mobil di SPBU"
                      width={600}
                      height={420}
                      className="h-56 w-full object-cover"
                    />
                  </div>
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F5F7FA] shadow-soft">
                    <Image
                      src="/images/fuel-motor.svg"
                      alt="Pengisian BBM motor oleh petugas SPBU"
                      width={600}
                      height={400}
                      className="h-56 w-full object-cover"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#00529C]">
                    Keunggulan Platform
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold text-[#142B45] sm:text-3xl">
                    Transparan, Akurat, dan Terverifikasi
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    BBMGO tidak menampilkan stok atau antrean fiktif. Setiap informasi yang
                    belum memiliki pembaruan valid akan ditampilkan secara jujur sebagai{" "}
                    <strong className="text-[#142B45]">Belum diketahui</strong>.
                  </p>
                  <div className="mt-6 space-y-3">
                    {[
                      "Sumber koordinat nyata dari OpenStreetMap & kurasi admin.",
                      "Sistem rekomendasi mempertimbangkan jarak, antrean, dan ketersediaan BBM.",
                      "Laporan masyarakat diverifikasi admin sebelum memengaruhi status SPBU.",
                    ].map((point) => (
                      <div key={point} className="flex items-start gap-2.5 text-sm text-[#142B45]">
                        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#00A859]" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* 6. CALL TO ACTION */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-3xl bg-[#142B45] px-6 py-12 text-white shadow-card sm:px-12">
              <div className="pertamina-stripe absolute inset-x-0 top-0 h-1.5" />
              <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                <div>
                  <h2 className="text-2xl font-extrabold sm:text-3xl">
                    Siap Mencari SPBU Terdekat atau Mengirim Laporan?
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-slate-300">
                    Daftar akun gratis untuk melaporkan kondisi antrean dan ketersediaan BBM di
                    sekitar Anda, atau langsung jelajahi peta SPBU sekarang.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/register">
                    <Button size="lg" variant="red">
                      Daftar Sekarang
                    </Button>
                  </Link>
                  <Link href="/rekomendasi">
                    <Button size="lg" variant="green">
                      Cari Rekomendasi
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
