import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  FuelStatusType,
  OperationalStatusType,
  QueueStatusType,
  ReportStatusType,
  ReportType,
  UserRole,
} from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const QUEUE_LABELS: Record<QueueStatusType, string> = {
  sepi: "Sepi",
  sedang: "Sedang",
  padat: "Padat",
  belum_diketahui: "Belum diketahui",
};

export const FUEL_STATUS_LABELS: Record<FuelStatusType, string> = {
  tersedia: "Tersedia",
  terbatas: "Terbatas",
  habis: "Habis",
  belum_diketahui: "Belum diketahui",
};

export const OPERATIONAL_LABELS: Record<OperationalStatusType, string> = {
  operasional: "Operasional",
  tutup_sementara: "Tutup Sementara",
  belum_diketahui: "Belum diketahui",
};

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  antrean_panjang: "Antrean Panjang",
  bbm_habis: "BBM Habis",
  bbm_tersedia: "BBM Tersedia",
  kemacetan: "Kemacetan Sekitar SPBU",
  lainnya: "Lainnya",
};

export const REPORT_STATUS_LABELS: Record<ReportStatusType, string> = {
  menunggu: "Menunggu",
  diverifikasi: "Diverifikasi",
  ditolak: "Ditolak",
};

export function formatDateTimeID(iso: string | null | undefined): string {
  if (!iso) return "Belum ada pembaruan";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  petugas: "Petugas SPBU",
  user: "Masyarakat",
};

export function getDashboardPathByRole(role: UserRole): string {
  if (role === "admin") return "/admin";
  if (role === "petugas") return "/petugas";
  return "/dashboard";
}

export type FreshnessStatus = "fresh" | "stale" | "expired";

export interface DataFreshnessInfo {
  status: FreshnessStatus;
  label: string;
  isExpired: boolean;
}

/**
 * Menentukan tingkat kesegaran data berdasarkan waktu pembaruan terakhir:
 * - <= 2 jam: Data terbaru
 * - 2 - 6 jam: Perlu diperbarui
 * - > 6 jam atau null: Data kedaluwarsa / Belum diperbarui
 */
export function getDataFreshness(iso: string | null | undefined): DataFreshnessInfo {
  if (!iso) {
    return {
      status: "expired",
      label: "Data kedaluwarsa",
      isExpired: true,
    };
  }
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  if (diffHours <= 2) {
    return {
      status: "fresh",
      label: "Data terbaru",
      isExpired: false,
    };
  }
  if (diffHours <= 6) {
    return {
      status: "stale",
      label: "Perlu diperbarui",
      isExpired: false,
    };
  }
  return {
    status: "expired",
    label: "Data kedaluwarsa",
    isExpired: true,
  };
}

export function formatRelativeID(iso: string | null | undefined): string {
  if (!iso) return "Belum diketahui";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Baru saja";
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return `${days} hari lalu`;
}
