"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, LogIn } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { toast } from "sonner";
import { getDashboardPathByRole } from "@/lib/utils";
import { loginSchema } from "@/lib/validations";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FadeIn } from "@/components/ui/motion";

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Login gagal.");
        return;
      }
      toast.success(`Selamat datang kembali, ${data.user.name}!`);
      router.push(getDashboardPathByRole(data.user.role));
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
                Platform Informasi SPBU Pertamina
              </span>
              <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                Pantau Antrean &amp; Ketersediaan BBM Secara Transparan
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Masuk ke portal BBMGO sesuai peran Anda: Masyarakat, Petugas SPBU, atau
                Administrator sistem di Bandar Lampung.
              </p>
            </div>
          </div>

          <div className="relative z-10 my-8 max-w-md space-y-3 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-sky-300">Akses 3 Role Terpadu</span>
              <span className="rounded-full bg-[#00A651] px-2.5 py-0.5 text-[10px] font-bold text-white">
                Aman
              </span>
            </div>
            <ul className="space-y-2.5 text-xs text-slate-200 sm:text-sm">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                User: Pantau peta, antrean, &amp; rekomendasi SPBU terdekat
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
                Petugas: Perbarui status antrean &amp; stok BBM SPBU tugasnya
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-red-400" />
                Admin: Kelola SPBU, petugas, penugasan, &amp; monitoring sistem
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
                  <div className="rounded-lg bg-white py-2 text-center text-sm font-bold text-[#0B132B] shadow-sm">
                    Login
                  </div>
                  <Link
                    href="/register"
                    className="rounded-lg py-2 text-center text-sm font-semibold text-slate-500 transition-colors hover:text-[#0B132B]"
                  >
                    Daftar Akun
                  </Link>
                </div>

                <div className="mb-5">
                  <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
                    Masuk ke Akun Anda
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Masukkan email dan password Anda untuk melanjutkan ke dashboard.
                  </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Email
                    </label>
                    <Input
                      type="email"
                      placeholder="nama@email.com"
                      {...register("email")}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-[#ED1C24]">{errors.email.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Password
                    </label>
                    <Input
                      type="password"
                      placeholder="Masukkan password"
                      {...register("password")}
                    />
                    {errors.password && (
                      <p className="mt-1 text-xs text-[#ED1C24]">{errors.password.message}</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={submitting}>
                    <LogIn className="h-4 w-4" />
                    {submitting ? "Memproses..." : "Login Sekarang"}
                  </Button>
                </form>

                <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
                  Belum punya akun masyarakat?{" "}
                  <Link href="/register" className="font-bold text-[#0054A6] hover:underline">
                    Daftar sekarang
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
