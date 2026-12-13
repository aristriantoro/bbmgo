import Link from "next/link";
import { MapPin, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t-4 border-[#0054A6] bg-[#0B132B] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <BrandLogo dark />
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Platform informasi SPBU berbasis peta untuk membantu masyarakat memantau lokasi SPBU,
              kondisi antrean, dan ketersediaan produk BBM Pertamina secara transparan.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              <span>Data lokasi bersumber dari OpenStreetMap &amp; verifikasi admin</span>
            </div>
          </div>

          <div className="space-y-2.5 md:col-span-3">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Navigasi
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/peta" className="transition-colors hover:text-white">
                  Peta SPBU
                </Link>
              </li>
              <li>
                <Link href="/rekomendasi" className="transition-colors hover:text-white">
                  Rekomendasi SPBU
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="transition-colors hover:text-white">
                  Tentang Kami
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5 md:col-span-4">
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Produk BBM Pertamina
            </h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#00A651]" /> Pertalite (RON 90)
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0054A6]" /> Pertamax (RON 92)
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ED1C24]" /> Solar / Biosolar
              </li>
              <li className="flex items-center gap-2 pt-1 text-emerald-300 font-semibold">
                <MapPin className="h-4 w-4 shrink-0" /> Area Layanan: Kota Bandar Lampung, Lampung
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} BBMGO (Bahan Bakar Minyak Go). Seluruh hak cipta dilindungi.</p>
          <p>Status antrean &amp; stok BBM berasal dari pembaruan petugas SPBU dan administrator.</p>
        </div>
      </div>
    </footer>
  );
}
