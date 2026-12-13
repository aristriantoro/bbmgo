"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { cn, getDashboardPathByRole } from "@/lib/utils";
import type { SafeUser } from "@/types/database";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/peta", label: "Peta SPBU" },
  { href: "/rekomendasi", label: "Rekomendasi" },
  { href: "/tentang", label: "Tentang Kami" },
];

export function Navbar({ user }: { user: SafeUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const dashboardHref = user ? getDashboardPathByRole(user.role) : "/dashboard";
  const dashboardLabel =
    user?.role === "admin"
      ? "Panel Admin"
      : user?.role === "petugas"
        ? "Panel Petugas"
        : "Dashboard";

  return (
    <>
      <div className="pertamina-stripe fixed left-0 top-0 z-50 h-1.5 w-full" />
      <header className="sticky top-1.5 z-40 border-b border-white/10 bg-[#0B132B]/95 text-white shadow-lg backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandLogo dark />

          {/* Desktop Navigation Pills */}
          <nav className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1 lg:flex">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-xl px-4 py-2 text-sm font-semibold transition-all",
                    active
                      ? "bg-[#0054A6] text-white shadow-glow-blue"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-2.5 sm:flex">
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all",
                    user.role === "admin"
                      ? "border border-amber-400/30 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25"
                      : user.role === "petugas"
                        ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                        : "bg-[#0054A6] text-white shadow-glow-blue hover:bg-blue-600"
                  )}
                >
                  {user.role === "petugas" ? (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  ) : (
                    <LayoutDashboard className="h-3.5 w-3.5" />
                  )}
                  <span>{dashboardLabel}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-red-300 transition-all hover:bg-red-500/15 hover:text-red-200"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 transition-all hover:bg-white/10 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-[#0054A6] px-4 py-2 text-sm font-bold text-white shadow-glow-blue transition-all hover:bg-blue-600"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-300 hover:bg-white/10 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle Menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <div className="space-y-2 border-t border-white/10 bg-[#131E3A] px-4 pb-5 pt-3 lg:hidden">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-xl px-4 py-2.5 text-sm font-semibold",
                    active
                      ? "bg-[#0054A6] text-white"
                      : "text-slate-200 hover:bg-white/10"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              {user ? (
                <>
                  <Link
                    href={dashboardHref}
                    onClick={() => setOpen(false)}
                    className="rounded-xl bg-[#0054A6] py-2.5 text-center text-xs font-bold text-white"
                  >
                    {dashboardLabel}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-xl bg-white/10 py-2.5 text-xs font-bold text-red-300"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-xl bg-white/10 py-2.5 text-center text-xs font-bold text-white"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="rounded-xl bg-[#0054A6] py-2.5 text-center text-xs font-bold text-white"
                  >
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
