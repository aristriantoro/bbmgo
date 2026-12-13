import Link from "next/link";
import { MapPin, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#142B45] text-white">
      <div className="pertamina-stripe h-1 w-full" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo dark />
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              Platform informasi SPBU berbasis peta untuk membantu masyarakat memantau lokasi SPBU,
              kondisi antrean, dan ketersediaan produk BBM Pertamina (Pertalite, Pertamax, Solar)
              secara transparan dan terverifikasi.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200">
              <ShieldCheck className="h-4 w-4 text-[#00A859]" />
              Data lokasi bersumber dari OpenStreetMap &amp; verifikasi admin
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Navigasi
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/" className="hover:text-white">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/peta" className="hover:text-white">
                  Peta SPBU
                </Link>
              </li>
              <li>
                <Link href="/rekomendasi" className="hover:text-white">
                  Rekomendasi SPBU
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="hover:text-white">
                  Tentang Kami
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300">
              Produk BBM Pertamina
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00A859]" /> Pertalite (RON 90)
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00529C]" /> Pertamax (RON 92)
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#E31E24]" /> Solar / Biosolar
              </li>
            </ul>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5" /> Wilayah Lampung &amp; Indonesia
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} BBMGO (Bahan Bakar Minyak Go). Seluruh hak cipta dilindungi.</p>
          <p>Status antrean &amp; stok BBM berasal dari pembaruan admin dan laporan terverifikasi.</p>
        </div>
      </div>
    </footer>
  );
}
