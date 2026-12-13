"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, UserPlus } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { toast } from "sonner";
import { registerSchema } from "@/lib/validations";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FadeIn } from "@/components/ui/motion";

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Pendaftaran gagal.");
        return;
      }
      toast.success("Pendaftaran berhasil! Selamat datang di BBMGO.");
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error("Terjadi kesalahan jaringan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="pertamina-stripe fixed left-0 top-0 z-50 h-1.5 w-full" />

      <div className="grid min-h-screen grid-cols-1 pt-1.5 lg:grid-cols-12">
        {/* Left Visual Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#0B132B] p-8 text-white sm:p-12 lg:col-span-6 lg:p-16">
          <img
            src="https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=1200&q=80"
            alt="SPBU BBMGO"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B132B]/95 via-[#003B75]/90 to-[#0B132B]/95" />
          <div className="topo-overlay absolute inset-0" />

          <div className="relative z-10 space-y-6">
            <BrandLogo dark />
            <div className="space-y-4 pt-4">
              <span className="inline-block rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-emerald-300">
                Portal Masyarakat BBMGO
              </span>
              <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                Hindari Antrean Panjang Sebelum Berkunjung ke SPBU
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Daftar akun gratis untuk mengakses ringkasan kondisi SPBU terkini, peta interaktif,
                dan rekomendasi SPBU terbaik di Bandar Lampung.
              </p>
            </div>
          </div>

          <div className="relative z-10 my-8 max-w-md space-y-3 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-300">Ringkasan Manfaat Akun</span>
              <span className="rounded-full bg-[#00A651] px-2.5 py-0.5 text-[10px] font-bold text-white">
                Gratis
              </span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-200 sm:text-sm">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Pantau kondisi antrean &amp; stok BBM secara realtime
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
                Dapatkan rekomendasi SPBU terdekat dengan antrean sepi
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-red-400" />
                Informasi terverifikasi langsung dari petugas SPBU
              </li>
            </ul>
          </div>

          <div className="relative z-10 text-xs text-slate-400">
            &copy; {new Date().getFullYear()} BBMGO &bull; Sistem Informasi SPBU Pertamina
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex items-center justify-center bg-slate-100 p-6 sm:p-12 lg:col-span-6">
          <FadeIn className="w-full max-w-md">
            <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-soft">
              <div className="pertamina-stripe h-1.5 w-full" />

              <div className="p-7 sm:p-9">
                <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                  <Link
                    href="/login"
                    className="rounded-lg py-2 text-center text-sm font-semibold text-slate-500 transition-colors hover:text-[#0B132B]"
                  >
                    Login
                  </Link>
                  <div className="rounded-lg bg-white py-2 text-center text-sm font-bold text-[#0B132B] shadow-sm">
                    Daftar Akun
                  </div>
                </div>

                <div className="mb-5">
                  <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
                    Daftar Akun Baru
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Lengkapi data diri Anda untuk membuat akun pengguna BBMGO.
                  </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Nama Lengkap
                    </label>
                    <Input placeholder="Contoh: Budi Santoso" {...register("name")} />
                    {errors.name && (
                      <p className="mt-1 text-xs text-[#ED1C24]">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Email
                    </label>
                    <Input type="email" placeholder="nama@email.com" {...register("email")} />
                    {errors.email && (
                      <p className="mt-1 text-xs text-[#ED1C24]">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Nomor Telepon (Opsional)
                    </label>
                    <Input placeholder="0812xxxxxxxx" {...register("phone")} />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-[#ED1C24]">{errors.phone.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Password
                    </label>
                    <Input
                      type="password"
                      placeholder="Minimal 8 karakter"
                      {...register("password")}
                    />
                    {errors.password && (
                      <p className="mt-1 text-xs text-[#ED1C24]">{errors.password.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    variant="green"
                    className="w-full"
                    size="lg"
                    disabled={submitting}
                  >
                    <UserPlus className="h-4 w-4" />
                    {submitting ? "Mendaftar..." : "Daftar Sekarang"}
                  </Button>
                </form>

                <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
                  Sudah punya akun?{" "}
                  <Link href="/login" className="font-bold text-[#0054A6] hover:underline">
                    Login di sini
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-5 text-center">
              <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-[#0B132B]">
                &larr; Kembali ke Beranda
              </Link>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
