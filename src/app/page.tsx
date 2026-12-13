import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Compass,
  Droplets,
  Gauge,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sliders,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getAllSpbusWithDetails, getPublicStats } from "@/lib/queries";
import { formatRelativeID, FUEL_STATUS_LABELS, QUEUE_LABELS } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FadeIn, ScrollReveal } from "@/components/ui/motion";
import { MapPreviewWrapper } from "@/components/map/MapPreviewWrapper";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [user, stats, spbus] = await Promise.all([
    getSessionUser(),
    getPublicStats(),
    getAllSpbusWithDetails({ includeInactive: false }),
  ]);

  const featuredSpbu =
    spbus.find(
      (s) =>
        s.operator_verified &&
        s.queue_status === "sepi" &&
        s.fuels.some((f) => f.status === "tersedia")
    ) ??
    spbus.find((s) => s.queue_updated_at) ??
    spbus[0] ??
    null;

  const pertaliteFuel = featuredSpbu?.fuels.find((f) => f.fuel_code === "pertalite");
  const pertamaxFuel = featuredSpbu?.fuels.find((f) => f.fuel_code === "pertamax");
  const solarFuel = featuredSpbu?.fuels.find((f) => f.fuel_code === "solar");

  const fuelCards = [
    {
      name: "Pertalite",
      ron: "Pertamina • RON 90",
      badgeClass: "bg-[#00A651]",
      countColor: "text-emerald-400",
      image:
        "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
      desc: "Bahan bakar bensin harian yang hemat dan ramah untuk kendaraan bermotor roda dua maupun mobil penumpang.",
      availableCount: stats.fuelAvailableCounts.pertalite ?? 0,
    },
    {
      name: "Pertamax",
      ron: "Pertamina • RON 92",
      badgeClass: "bg-[#0054A6]",
      countColor: "text-sky-400",
      image:
        "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=800&q=80",
      desc: "Bahan bakar bensin beroktan tinggi dengan aditif pembersih mesin untuk pembakaran sempurna dan performa optimal.",
      availableCount: stats.fuelAvailableCounts.pertamax ?? 0,
    },
    {
      name: "Solar / Biosolar",
      ron: "Pertamina • CN 48 / Biosolar",
      badgeClass: "bg-[#ED1C24]",
      countColor: "text-red-400",
      image:
        "https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80",
      desc: "Bahan bakar diesel Pertamina yang tangguh untuk kendaraan niaga, transportasi logistik, dan mesin diesel.",
      availableCount: stats.fuelAvailableCounts.solar ?? 0,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <Navbar user={user} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-[#0B132B] text-white">
          <img
            src="https://images.unsplash.com/photo-1527018601619-a508a2be00cd?auto=format&fit=crop&w=1600&q=80"
            alt="SPBU Modern Malam Hari"
            className="absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/90 to-[#0B132B]/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B] via-transparent to-[#0054A6]/20" />
          <div className="topo-overlay absolute inset-0" />

          <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
              {/* Left Hero Copy */}
              <FadeIn className="space-y-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 backdrop-blur-md">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#00A651]" />
                  <span className="text-xs font-bold uppercase tracking-wide text-emerald-300">
                    Pantauan SPBU Bandar Lampung &amp; Indonesia
                  </span>
                </div>

                <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[54px]">
                  Temukan SPBU Lebih Mudah dengan{" "}
                  <span className="bg-gradient-to-r from-red-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
                    BBMGO
                  </span>
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Cek kepadatan antrean secara transparan, pantau stok resmi{" "}
                  <strong className="text-white">Pertalite, Pertamax, dan Solar</strong> dari
                  pembaruan petugas SPBU, serta temukan rute SPBU alternatif terdekat.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href="/peta"
                    className="inline-flex items-center gap-2.5 rounded-2xl bg-[#ED1C24] px-7 py-4 text-sm font-bold text-white shadow-glow-red transition-all hover:bg-red-600 sm:text-base"
                  >
                    <MapPin className="h-5 w-5" />
                    <span>Jelajahi Peta SPBU</span>
                  </Link>
                  <Link
                    href="/rekomendasi"
                    className="inline-flex items-center gap-2.5 rounded-2xl bg-[#0054A6] px-7 py-4 text-sm font-bold text-white shadow-glow-blue transition-all hover:bg-blue-600 sm:text-base"
                  >
                    <Compass className="h-5 w-5" />
                    <span>Cari Rekomendasi</span>
                  </Link>
                </div>

                <div className="flex flex-wrap items-center gap-5 pt-3 text-xs text-slate-300 sm:text-sm">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#00A651]" /> Data Lokasi Nyata OSM
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-sky-400" /> Khusus Produk Pertamina
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-red-400" /> Pembaruan Resmi Petugas SPBU
                  </span>
                </div>
              </FadeIn>

              {/* Right Hero: Featured Active SPBU Card (Real DB Data) */}
              <FadeIn delay={0.1} className="lg:col-span-5">
                <div className="overflow-hidden rounded-3xl border border-white/15 bg-slate-900/80 shadow-2xl backdrop-blur-xl">
                  <div className="relative h-48">
                    <img
                      src="/images/fuel-car.jpg"
                      alt={featuredSpbu?.name ?? "SPBU Pertamina BBMGO"}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/35 to-transparent" />

                    <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                      <span className="rounded-full bg-[#0054A6] px-3 py-1 text-xs font-bold text-white shadow">
                        {featuredSpbu?.operator_verified
                          ? "Pertamina Terverifikasi"
                          : "SPBU Terdaftar"}
                      </span>
                    </div>
                    <div className="absolute right-3.5 top-3.5">
                      <span
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white shadow ${
                          featuredSpbu?.queue_status === "sepi"
                            ? "bg-[#00A651]"
                            : featuredSpbu?.queue_status === "sedang"
                              ? "bg-amber-500"
                              : featuredSpbu?.queue_status === "padat"
                                ? "bg-[#ED1C24]"
                                : "bg-slate-600"
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full bg-white" />
                        Antrean {QUEUE_LABELS[featuredSpbu?.queue_status ?? "belum_diketahui"]}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-4 right-4">
                      <p className="text-xs font-bold text-sky-300">
                        {featuredSpbu
                          ? `${featuredSpbu.code} • ${featuredSpbu.city}`
                          : "Bandar Lampung"}
                      </p>
                      <h3 className="font-display text-xl font-extrabold text-white">
                        {featuredSpbu?.name ?? "SPBU Pertamina Bandar Lampung"}
                      </h3>
                    </div>
                  </div>

                  <div className="space-y-4 p-5">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3 text-center">
                        <span className="block text-[11px] font-semibold text-emerald-300">
                          Pertalite
                        </span>
                        <span className="text-sm font-extrabold text-white">
                          {FUEL_STATUS_LABELS[pertaliteFuel?.status ?? "belum_diketahui"]}
                        </span>
                      </div>
                      <div className="rounded-2xl border border-blue-400/30 bg-blue-500/15 p-3 text-center">
                        <span className="block text-[11px] font-semibold text-sky-300">
                          Pertamax
                        </span>
                        <span className="text-sm font-extrabold text-white">
                          {FUEL_STATUS_LABELS[pertamaxFuel?.status ?? "belum_diketahui"]}
                        </span>
                      </div>
                      <div className="rounded-2xl border border-amber-400/30 bg-amber-500/15 p-3 text-center">
                        <span className="block text-[11px] font-semibold text-amber-300">
                          Solar
                        </span>
                        <span className="text-sm font-extrabold text-white">
                          {FUEL_STATUS_LABELS[solarFuel?.status ?? "belum_diketahui"]}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-2">
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock className="h-3.5 w-3.5 text-emerald-400" />
                        Diperbarui {formatRelativeID(featuredSpbu?.queue_updated_at)}
                      </span>
                      <Link
                        href={featuredSpbu ? `/spbu/${featuredSpbu.id}` : "/peta"}
                        className="flex items-center gap-1 text-xs font-bold text-sky-400 hover:text-sky-300"
                      >
                        <span>Lihat Detail</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </FadeIn>
            </div>

            {/* 4 METRIC CARDS */}
            <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-blue-400/30 bg-gradient-to-br from-blue-600/30 to-slate-900/90 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      Total SPBU Terdata
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-extrabold text-white">
                      {stats.totalSpbu}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">Titik lokasi nyata di Lampung</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0054A6] text-white shadow-lg">
                    <MapPin className="h-6 w-6" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-600/30 to-slate-900/90 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Antrean Sepi
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-extrabold text-white">
                      {stats.queueCounts.sepi}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Sedang: {stats.queueCounts.sedang} &bull; Padat: {stats.queueCounts.padat}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00A651] text-white shadow-lg">
                    <Gauge className="h-6 w-6" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-600/30 to-slate-900/90 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      Status Terverifikasi
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-extrabold text-white">
                      {stats.verifiedPertaminaSpbu}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">Operator resmi Pertamina</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-lg">
                    <BadgeCheck className="h-6 w-6" />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-red-400/30 bg-gradient-to-br from-red-600/30 to-slate-900/90 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-red-300">
                      Pertalite Tersedia
                    </p>
                    <h3 className="mt-1 font-display text-3xl font-extrabold text-white">
                      {stats.fuelAvailableCounts.pertalite ?? 0}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      Pertamax: {stats.fuelAvailableCounts.pertamax ?? 0} &bull; Solar:{" "}
                      {stats.fuelAvailableCounts.solar ?? 0}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ED1C24] text-white shadow-lg">
                    <Droplets className="h-6 w-6" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CARA KERJA BBMGO */}
        <section className="bg-slate-100 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal className="mx-auto mb-12 max-w-2xl text-center">
              <span className="rounded-full bg-[#0054A6]/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0054A6]">
                Alur Penggunaan
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold text-[#0B132B] sm:text-4xl">
                Cara Kerja BBMGO
              </h2>
              <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Dirancang agar pengendara mendapatkan informasi lapangan paling akurat dari petugas
                SPBU sebelum menuju lokasi.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
              <div className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft transition-all hover:-translate-y-1.5">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80"
                    alt="Cari Lokasi SPBU"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/80 via-[#0B132B]/20 to-transparent" />
                  <span className="absolute left-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#0054A6] font-display text-sm font-extrabold text-white shadow">
                    01
                  </span>
                  <h3 className="absolute bottom-3.5 left-4 font-display text-lg font-bold text-white">
                    Cari Lokasi SPBU
                  </h3>
                </div>
                <div className="p-6">
                  <p className="text-sm leading-relaxed text-slate-600">
                    Buka <strong>Peta SPBU</strong> atau halaman <strong>Rekomendasi</strong> untuk
                    memindai seluruh titik SPBU Pertamina terdekat dari posisi GPS Anda.
                  </p>
                </div>
              </div>

              <div className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft transition-all hover:-translate-y-1.5">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=800&q=80"
                    alt="Pantau Antrean & BBM"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/80 via-[#0B132B]/20 to-transparent" />
                  <span className="absolute left-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#00A651] font-display text-sm font-extrabold text-white shadow">
                    02
                  </span>
                  <h3 className="absolute bottom-3.5 left-4 font-display text-lg font-bold text-white">
                    Pantau Antrean &amp; BBM
                  </h3>
                </div>
                <div className="p-6">
                  <p className="text-sm leading-relaxed text-slate-600">
                    Periksa status antrean (<strong>Sepi, Sedang, Padat</strong>) dan kepastian
                    stok Pertalite, Pertamax, maupun Solar yang diperbarui petugas SPBU.
                  </p>
                </div>
              </div>

              <div className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft transition-all hover:-translate-y-1.5">
                <div className="relative h-44 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=800&q=80"
                    alt="Navigasi Langsung"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/80 via-[#0B132B]/20 to-transparent" />
                  <span className="absolute left-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#ED1C24] font-display text-sm font-extrabold text-white shadow">
                    03
                  </span>
                  <h3 className="absolute bottom-3.5 left-4 font-display text-lg font-bold text-white">
                    Navigasi ke Tujuan
                  </h3>
                </div>
                <div className="p-6">
                  <p className="text-sm leading-relaxed text-slate-600">
                    Mulai navigasi Google Maps sekali klik ke SPBU pilihan dengan antrean paling
                    sepi dan jenis BBM yang sesuai kebutuhan kendaraan Anda.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* INFORMASI BBM PERTAMINA */}
        <section className="relative overflow-hidden bg-[#0B132B] py-16 text-white lg:py-20">
          <div className="topo-overlay absolute inset-0" />
          <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-400">
                  Produk Resmi Pertamina
                </span>
                <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
                  Informasi BBM Pertamina
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Pemantauan khusus tiga produk utama Pertamina berdasarkan pembaruan petugas SPBU.
                </p>
              </div>
              <Link
                href="/rekomendasi"
                className="inline-flex items-center gap-2 self-start rounded-xl bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition-all hover:bg-white/20"
              >
                <span>Cari Rekomendasi BBM</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
              {fuelCards.map((fc) => (
                <div
                  key={fc.name}
                  className="flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#131E3A] shadow-xl"
                >
                  <div>
                    <div className="relative h-40">
                      <img
                        src={fc.image}
                        alt={fc.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#131E3A] via-[#131E3A]/40 to-transparent" />
                      <span
                        className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white shadow ${fc.badgeClass}`}
                      >
                        {fc.ron}
                      </span>
                    </div>
                    <div className="p-6 pt-3">
                      <h3 className="font-display text-2xl font-extrabold text-white">{fc.name}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">{fc.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 bg-black/25 px-6 py-4">
                    <span className="text-xs text-slate-400">SPBU tersedia / terbatas</span>
                    <span className={`text-sm font-extrabold ${fc.countColor}`}>
                      {fc.availableCount} SPBU
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PREVIEW PETA INTERAKTIF */}
        <section id="preview-peta" className="bg-slate-100 py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#0054A6]">
                  Peta Interaktif
                </span>
                <h2 className="mt-1 font-display text-3xl font-extrabold text-[#0B132B]">
                  Preview Peta SPBU Bandar Lampung
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Menampilkan titik lokasi SPBU dari database. Klik marker untuk melihat detail
                  &amp; navigasi.
                </p>
              </div>
              <Link
                href="/peta"
                className="inline-flex items-center gap-2 self-start rounded-xl bg-[#0054A6] px-5 py-3 text-sm font-bold text-white shadow-glow-blue transition-all hover:bg-[#003B75]"
              >
                <span>Buka Peta Lengkap</span>
                <Maximize2 className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-3 shadow-soft">
              <MapPreviewWrapper spbus={spbus} heightClass="h-[380px] sm:h-[430px]" />
              <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-1 pt-3 text-xs font-semibold text-slate-600">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00A651]" /> Sepi
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Sedang
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ED1C24]" /> Padat
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-400" /> Belum diketahui /
                    Kedaluwarsa
                  </span>
                </div>
                <span className="text-slate-400">
                  Pusat Koordinat: Bandar Lampung (-5.3971, 105.2668)
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* TRANSPARAN, AKURAT, DAN TERVERIFIKASI */}
        <section className="border-t border-slate-200/70 bg-white py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="grid grid-cols-2 gap-4 lg:col-span-6">
                <div className="group relative h-72 overflow-hidden rounded-3xl shadow-lg sm:h-80">
                  <img
                    src="https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=700&q=80"
                    alt="Pengisian Bahan Bakar SPBU"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      Akurasi Stok
                    </span>
                    <p className="mt-0.5 font-display text-sm font-bold">
                      Pembaruan Langsung Petugas SPBU
                    </p>
                  </div>
                </div>
                <div className="group relative mt-6 h-72 overflow-hidden rounded-3xl shadow-lg sm:h-80">
                  <img
                    src="https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=700&q=80"
                    alt="Kendaraan Pengendara"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                      Kurasi Peta
                    </span>
                    <p className="mt-0.5 font-display text-sm font-bold">
                      Koordinat Nyata Terverifikasi
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 lg:col-span-6">
                <span className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#00A651]">
                  Keunggulan Platform
                </span>
                <h2 className="font-display text-3xl font-extrabold leading-tight text-[#0B132B] sm:text-4xl">
                  Transparan, Akurat, dan Terverifikasi
                </h2>
                <p className="leading-relaxed text-slate-600">
                  BBMGO tidak menampilkan stok atau antrean fiktif. Setiap informasi yang belum
                  memiliki pembaruan valid dari petugas ditandai secara jujur sebagai{" "}
                  <strong>&ldquo;Belum diketahui&rdquo;</strong> atau{" "}
                  <strong>&ldquo;Data kedaluwarsa&rdquo;</strong>.
                </p>

                <div className="space-y-4 pt-2">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-slate-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0054A6] text-white">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0B132B]">
                        Sumber Koordinat Nyata OpenStreetMap &amp; Kurasi Admin
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Setiap titik SPBU diverifikasi keabsahan operator Pertaminanya.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-slate-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00A651] text-white">
                      <Sliders className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0B132B]">
                        Sistem Rekomendasi Cerdas Multi-Kriteria
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Mempertimbangkan jarak (45%), antrean (35%), dan ketersediaan BBM (20%).
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-slate-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#ED1C24] text-white">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#0B132B]">
                        Pembaruan Terkendali 3 Role (Admin, Petugas, User)
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Hanya petugas SPBU tertugas dan administrator yang dapat memperbarui status
                        antrean &amp; BBM.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM CTA BANNER */}
        <section className="bg-slate-100 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[32px] shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1600&q=80"
                alt="Perjalanan Jalan Raya"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B]/95 via-[#003B75]/90 to-[#0B132B]/85" />
              <div className="topo-overlay absolute inset-0" />

              <div className="relative z-10 flex flex-col justify-between gap-8 p-8 text-white sm:p-12 lg:flex-row lg:items-center lg:p-14">
                <div className="max-w-2xl">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-300">
                    Portal Informasi Pengendara
                  </span>
                  <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-4xl">
                    Siap Mencari SPBU Terdekat dengan Antrean Sepi?
                  </h2>
                  <p className="mt-2.5 text-sm text-slate-300 sm:text-base">
                    Masuk ke portal informasi BBMGO atau langsung jelajahi peta interaktif dan
                    rekomendasi SPBU Pertamina terbaik di sekitar Anda.
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-3.5 sm:flex-row">
                  <Link
                    href={user ? "/dashboard" : "/register"}
                    className="rounded-2xl bg-[#ED1C24] px-7 py-4 text-center text-sm font-bold text-white shadow-glow-red transition-all hover:bg-red-600"
                  >
                    {user ? "Buka Dashboard" : "Daftar Sekarang"}
                  </Link>
                  <Link
                    href="/rekomendasi"
                    className="rounded-2xl bg-[#00A651] px-7 py-4 text-center text-sm font-bold text-white shadow-glow-green transition-all hover:bg-emerald-600"
                  >
                    Cari Rekomendasi
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
