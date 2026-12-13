"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { toast } from "sonner";
import { registerSchema } from "@/lib/validations";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 py-12">
      <FadeIn className="w-full max-w-md">
        <div className="mb-6 text-center">
          <BrandLogo className="justify-center" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#142B45]">
            Daftar Akun Baru
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Bergabung untuk melaporkan kondisi SPBU dan memantau riwayat laporan Anda.
          </p>
        </div>

        <Card>
          <div className="pertamina-stripe h-1.5 w-full rounded-t-2xl" />
          <CardContent className="p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Nama Lengkap
                </label>
                <Input placeholder="Contoh: Budi Santoso" {...register("name")} />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#E31E24]">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Email
                </label>
                <Input type="email" placeholder="nama@email.com" {...register("email")} />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#E31E24]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Nomor Telepon (Opsional)
                </label>
                <Input placeholder="0812xxxxxxxx" {...register("phone")} />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#E31E24]">{errors.phone.message}</p>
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
                  <p className="mt-1 text-xs text-[#E31E24]">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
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
              <Link href="/login" className="font-bold text-[#00529C] hover:underline">
                Login di sini
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="mt-4 text-center">
          <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-[#142B45]">
            &larr; Kembali ke Beranda
          </Link>
        </div>
      </FadeIn>
    </div>
  );
}
