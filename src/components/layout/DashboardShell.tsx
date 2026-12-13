"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  Activity,
  CheckSquare,
  Clock,
  Droplets,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Navigation,
  Settings,
  ShieldCheck,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { cn } from "@/lib/utils";
import type { SafeUser } from "@/types/database";

const USER_MENU = [
  { href: "/dashboard", label: "Dashboard Info", icon: LayoutDashboard },
  { href: "/peta", label: "Peta SPBU", icon: MapPin },
  { href: "/rekomendasi", label: "Rekomendasi SPBU", icon: Navigation },
  { href: "/dashboard/profil", label: "Profil & Password", icon: UserIcon },
];

const PETUGAS_MENU = [
  { href: "/petugas", label: "Dashboard Petugas", icon: LayoutDashboard },
  { href: "/petugas/riwayat", label: "Riwayat Pembaruan", icon: History },
  { href: "/petugas/profil", label: "Profil & Password", icon: UserIcon },
];

const ADMIN_MENU = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/spbu", label: "Manajemen SPBU", icon: MapPin },
  { href: "/admin/petugas", label: "Manajemen Petugas", icon: ShieldCheck },
  { href: "/admin/pengguna", label: "Manajemen User", icon: Users },
  { href: "/admin/antrean", label: "Monitoring Antrean", icon: Clock },
  { href: "/admin/bbm", label: "Monitoring BBM", icon: Droplets },
  { href: "/admin/riwayat-antrean", label: "Laporan & Aktivitas", icon: Activity },
  { href: "/admin/laporan", label: "Masukan Masyarakat", icon: FileText },
  { href: "/admin/verifikasi", label: "Tinjau Masukan", icon: CheckSquare },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
];

export function DashboardShell({
  user,
  variant,
  children,
}: {
  user: SafeUser;
  variant: "user" | "petugas" | "admin";
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menu =
    variant === "admin"
      ? ADMIN_MENU
      : variant === "petugas"
        ? PETUGAS_MENU
        : USER_MENU;

  const panelSubtitle =
    variant === "admin"
      ? "Panel Admin"
      : variant === "petugas"
        ? "Panel Petugas"
        : "Portal Informasi";

  const headerTitle =
    variant === "admin"
      ? "Panel Administrator BBMGO"
      : variant === "petugas"
        ? "Dashboard Operasional Petugas SPBU"
        : "Portal Informasi SPBU BBMGO";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const SidebarContent = (
    <div className="flex h-full flex-col border-r border-white/10 bg-[#0B132B] text-white">
      <div className="pertamina-stripe h-1.5 w-full" />
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <BrandLogo
          dark
          subtitle={panelSubtitle}
        />
        <button
          type="button"
          className="rounded-lg p-1 text-slate-300 hover:bg-white/10 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="custom-scroll flex-1 space-y-1.5 overflow-y-auto px-3.5 py-4">
        {menu.map((item) => {
          const active =
            item.href === "/admin" ||
            item.href === "/petugas" ||
            item.href === "/dashboard"
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all",
                active
                  ? "bg-[#0054A6] text-white shadow-glow-blue"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1.5 border-t border-white/10 p-4">
        <Link
          href="/peta"
          className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold text-emerald-400 transition-colors hover:bg-white/5"
        >
          <MapPin className="h-4 w-4" />
          Lihat Peta Publik
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold text-red-400 transition-colors hover:bg-white/5"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-screen w-64 max-w-[80vw]">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-xl border border-slate-200 p-2 text-[#0B132B] lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka Sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <p className="font-display text-sm font-bold text-[#0B132B]">
              {headerTitle}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-bold text-[#0B132B]">{user.name}</p>
              <p className="text-[11px] text-slate-400">{user.email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0054A6] text-xs font-extrabold text-white shadow-sm">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
