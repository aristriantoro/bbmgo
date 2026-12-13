import { CheckCircle2, Database, MapPin, ShieldCheck } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function TentangPage() {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA]">
      <Navbar user={user} />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#00529C]">
            Tentang Platform
          </span>
          <h1 className="mt-2 text-3xl font-extrabold text-[#142B45] sm:text-4xl">
            Mengenal BBMGO
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            BBMGO (Bahan Bakar Minyak Go) adalah platform informasi SPBU berbasis peta yang
            membantu masyarakat menemukan SPBU terdekat, memantau antrean, dan mengecek
            ketersediaan produk BBM Pertamina.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <MapPin className="h-8 w-8 text-[#E31E24]" />
              <h3 className="mt-4 text-lg font-bold text-[#142B45]">Data Lokasi Nyata</h3>
              <p className="mt-2 text-sm text-slate-600">
                Lokasi SPBU bersumber dari OpenStreetMap Overpass API dan kurasi admin. SPBU
                yang operatornya belum dipastikan ditandai secara jujur sebagai belum terverifikasi.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <Database className="h-8 w-8 text-[#00529C]" />
              <h3 className="mt-4 text-lg font-bold text-[#142B45]">Khusus Produk Pertamina</h3>
              <p className="mt-2 text-sm text-slate-600">
                BBMGO memfokuskan pemantauan pada tiga produk resmi Pertamina: Pertalite,
                Pertamax, dan Solar, tanpa menampilkan data stok fiktif.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <ShieldCheck className="h-8 w-8 text-[#00A859]" />
              <h3 className="mt-4 text-lg font-bold text-[#142B45]">Verifikasi Ketat</h3>
              <p className="mt-2 text-sm text-slate-600">
                Setiap laporan kondisi lapangan dari pengguna akan ditinjau oleh admin sebelum
                diterapkan ke status resmi SPBU.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8">
          <CardContent className="p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-[#142B45]">
              Prinsip Kejujuran Data
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              {[
                "Status antrean dan ketersediaan BBM tidak bersifat real-time otomatis, melainkan berasal dari pembaruan admin dan laporan terverifikasi.",
                "Jika belum ada informasi terbaru yang valid, status ditampilkan sebagai 'Belum diketahui'.",
                "Setiap SPBU dilengkapi waktu pembaruan terakhir agar pengguna dapat menilai kebaruan informasi.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00A859]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
