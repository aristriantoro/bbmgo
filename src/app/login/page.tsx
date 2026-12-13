"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { toast } from "sonner";
import { getDashboardPathByRole } from "@/lib/utils";
import { loginSchema } from "@/lib/validations";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] px-4 py-12">
      <FadeIn className="w-full max-w-md">
        <div className="mb-6 text-center">
          <BrandLogo className="justify-center" />
          <h1 className="mt-4 text-2xl font-extrabold text-[#142B45]">
            Masuk ke Akun Anda
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pantau SPBU, kirim laporan kondisi lapangan, atau kelola data SPBU.
          </p>
        </div>

        <Card>
          <div className="pertamina-stripe h-1.5 w-full rounded-t-2xl" />
          <CardContent className="p-6 sm:p-8">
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
                  <p className="mt-1 text-xs text-[#E31E24]">
                    {errors.email.message}
                  </p>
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
                <LogIn className="h-4 w-4" />
                {submitting ? "Memproses..." : "Login"}
              </Button>
            </form>

            <div className="mt-6 border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
              Belum punya akun?{" "}
              <Link
                href="/register"
                className="font-bold text-[#00529C] hover:underline"
              >
                Daftar sekarang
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
