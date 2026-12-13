import {
  cn,
  FUEL_STATUS_LABELS,
  getDataFreshness,
  OPERATIONAL_LABELS,
  QUEUE_LABELS,
  REPORT_STATUS_LABELS,
  ROLE_LABELS,
} from "@/lib/utils";
import type {
  FuelStatusType,
  OperationalStatusType,
  QueueStatusType,
  ReportStatusType,
  UserRole,
} from "@/types/database";

export function QueueBadge({ status }: { status: QueueStatusType }) {
  const styles: Record<QueueStatusType, string> = {
    sepi: "bg-emerald-50 text-[#00A859] border-emerald-200",
    sedang: "bg-amber-50 text-amber-700 border-amber-200",
    padat: "bg-red-50 text-[#E31E24] border-red-200",
    belum_diketahui: "bg-slate-100 text-slate-600 border-slate-200",
  };
  const dot: Record<QueueStatusType, string> = {
    sepi: "bg-[#00A859]",
    sedang: "bg-amber-500",
    padat: "bg-[#E31E24]",
    belum_diketahui: "bg-slate-400",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status]
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dot[status])} />
      {QUEUE_LABELS[status]}
    </span>
  );
}

export function FuelBadge({ status }: { status: FuelStatusType }) {
  const styles: Record<FuelStatusType, string> = {
    tersedia: "bg-emerald-50 text-[#00A859] border-emerald-200",
    terbatas: "bg-amber-50 text-amber-700 border-amber-200",
    habis: "bg-red-50 text-[#E31E24] border-red-200",
    belum_diketahui: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status]
      )}
    >
      {FUEL_STATUS_LABELS[status]}
    </span>
  );
}

export function ReportStatusBadge({ status }: { status: ReportStatusType }) {
  const styles: Record<ReportStatusType, string> = {
    menunggu: "bg-amber-50 text-amber-700 border-amber-200",
    diverifikasi: "bg-emerald-50 text-[#00A859] border-emerald-200",
    ditolak: "bg-red-50 text-[#E31E24] border-red-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status]
      )}
    >
      {REPORT_STATUS_LABELS[status]}
    </span>
  );
}

export function OperationalBadge({ status }: { status: OperationalStatusType }) {
  const styles: Record<OperationalStatusType, string> = {
    operasional: "bg-blue-50 text-[#00529C] border-blue-200",
    tutup_sementara: "bg-red-50 text-[#E31E24] border-red-200",
    belum_diketahui: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        styles[status]
      )}
    >
      {OPERATIONAL_LABELS[status]}
    </span>
  );
}

export function OperatorBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#00529C]">
      Pertamina Terverifikasi
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      Operator Belum Terverifikasi
    </span>
  );
}

export function FreshnessBadge({ updatedAt }: { updatedAt: string | null | undefined }) {
  const info = getDataFreshness(updatedAt);
  const styles = {
    fresh: "bg-emerald-50 text-[#00A859] border-emerald-200",
    stale: "bg-amber-50 text-amber-700 border-amber-200",
    expired: "bg-slate-100 text-slate-600 border-slate-300",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
        styles[info.status]
      )}
    >
      {info.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const styles: Record<UserRole, string> = {
    admin: "bg-blue-50 text-[#00529C] border-blue-200",
    petugas: "bg-emerald-50 text-[#00A859] border-emerald-200",
    user: "bg-slate-100 text-slate-700 border-slate-200",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase",
        styles[role]
      )}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}
