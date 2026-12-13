import { Database, MapPin, ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const dynamic = "force-dynamic";

export default async function TentangPage() {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <Navbar user={user} />

      <main className="flex-1">
        {/* Hero Banner */}
        <div className="relative overflow-hidden bg-[#0B132B] py-16 text-white">
          <img
            src="https://images.unsplash.com/photo-1527018601619-a508a2be00cd?auto=format&fit=crop&w=1600&q=80"
            alt="Tentang BBMGO"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B132B]/90 via-[#0B132B]/85 to-[#0B132B]" />
          <div className="topo-overlay absolute inset-0" />

          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <span className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-widest text-sky-300">
              Tentang Platform
            </span>
            <h1 className="mt-4 font-display text-4xl font-extrabold sm:text-5xl">
              Mengenal BBMGO
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
              BBMGO (Bahan Bakar Minyak Go) adalah platform informasi SPBU berbasis peta yang
              membantu masyarakat menemukan SPBU terdekat, memantau antrean, dan mengecek
              ketersediaan produk BBM Pertamina secara transparan.
            </p>
          </div>
        </div>

        {/* 3 Pilar Utama */}
        <div className="relative z-20 mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-soft">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#ED1C24]">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#0B132B]">
                Data Lokasi Nyata
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Lokasi SPBU bersumber dari <strong>OpenStreetMap Overpass API</strong> dan kurasi
                admin. Setiap titik SPBU diverifikasi keabsahan operator Pertaminanya.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-soft">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#0054A6]">
                <Database className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#0B132B]">
                Khusus Produk Pertamina
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                BBMGO memfokuskan pemantauan pada tiga produk resmi Pertamina:{" "}
                <strong>Pertalite, Pertamax, dan Solar</strong>, tanpa menampilkan data stok
                fiktif.
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-soft">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#00A651]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#0B132B]">
                Pembaruan Terkendali
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                Status antrean dan ketersediaan BBM diperbarui langsung oleh petugas SPBU yang
                ditugaskan dan dipantau oleh administrator sistem.
              </p>
            </div>
          </div>
        </div>

        {/* Prinsip Kejujuran Data Timeline */}
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-soft sm:p-10">
            <h2 className="mb-6 font-display text-2xl font-extrabold text-[#0B132B] sm:text-3xl">
              Prinsip Kejujuran Data BBMGO
            </h2>
            <div className="ml-2 space-y-6 border-l-2 border-[#0054A6]/30 pl-6">
              <div className="relative">
                <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full bg-[#00A651] ring-4 ring-emerald-100" />
                <h4 className="font-bold text-[#0B132B]">
                  1. Berbasis Pembaruan Petugas &amp; Administrator
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Status antrean dan ketersediaan BBM tidak bersifat simulasi acak, melainkan berasal
                  dari pembaruan resmi petugas SPBU dan koreksi administrator.
                </p>
              </div>
              <div className="relative">
                <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full bg-[#0054A6] ring-4 ring-blue-100" />
                <h4 className="font-bold text-[#0B132B]">
                  2. Transparansi Status &ldquo;Belum diketahui&rdquo; &amp; &ldquo;Data
                  kedaluwarsa&rdquo;
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Jika belum ada pembaruan terbaru dalam jangka waktu tertentu, status ditandai
                  secara jujur agar pengguna tidak mendapat informasi usang.
                </p>
              </div>
              <div className="relative">
                <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full bg-[#ED1C24] ring-4 ring-red-100" />
                <h4 className="font-bold text-[#0B132B]">
                  3. Stempel Waktu &amp; Identitas Petugas Pembaru
                </h4>
                <p className="mt-1 text-sm text-slate-600">
                  Setiap SPBU dilengkapi waktu pembaruan terakhir dan identitas petugas agar
                  pengguna dapat menilai kebaruan informasi sebelum berkunjung.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
