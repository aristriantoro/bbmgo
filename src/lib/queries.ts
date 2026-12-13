import { isWithinBandarLampung } from "@/lib/geo";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type {
  ActivityLogRecord,
  FuelHistoryRecord,
  FuelStatusType,
  FuelTypeRecord,
  PetugasWithAssignments,
  PublicStats,
  QueueHistoryRecord,
  QueueStatusType,
  ReportWithDetails,
  SpbuFuelItem,
  SpbuWithDetails,
  UserRole,
} from "@/types/database";

export async function getFuelTypes(): Promise<FuelTypeRecord[]> {
  if (!isSupabaseConfigured()) {
    return [
      { id: 1, code: "pertalite", name: "Pertalite", provider: "Pertamina", description: "Bensin RON 90 Pertamina" },
      { id: 2, code: "pertamax", name: "Pertamax", provider: "Pertamina", description: "Bensin RON 92 Pertamina" },
      { id: 3, code: "solar", name: "Solar", provider: "Pertamina", description: "Diesel / Biosolar Pertamina" },
    ];
  }
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("fuel_types")
    .select("id, code, name, provider, description")
    .order("id", { ascending: true });
  return (data ?? []) as FuelTypeRecord[];
}

export async function getPublicStats(): Promise<PublicStats> {
  if (!isSupabaseConfigured()) {
    return {
      totalSpbu: 0,
      verifiedPertaminaSpbu: 0,
      unverifiedSpbu: 0,
      queueCounts: { sepi: 0, sedang: 0, padat: 0, belum_diketahui: 0 },
      fuelAvailableCounts: { pertalite: 0, pertamax: 0, solar: 0 },
      totalReports: 0,
      verifiedReports: 0,
      configured: false,
    };
  }

  const supabase = getSupabaseAdmin();
  const [spbuRes, queueRes, fuelsRes, fuelTypesRes, reportsRes] = await Promise.all([
    supabase.from("spbu").select("id, latitude, longitude, operator_verified").eq("is_active", true),
    supabase.from("queue_status").select("spbu_id, status, spbu!inner(is_active)").eq("spbu.is_active", true),
    supabase.from("spbu_fuels").select("spbu_id, fuel_type_id, status, spbu!inner(is_active)").eq("spbu.is_active", true),
    supabase.from("fuel_types").select("id, code"),
    supabase.from("reports").select("id, status"),
  ]);

  const spbuList = (spbuRes.data ?? []).filter((s) =>
    isWithinBandarLampung(s.latitude, s.longitude)
  );
  const validSpbuIds = new Set(spbuList.map((s) => s.id));
  const totalSpbu = spbuList.length;
  const verifiedPertaminaSpbu = spbuList.filter((s) => s.operator_verified).length;
  const unverifiedSpbu = totalSpbu - verifiedPertaminaSpbu;

  const queueCounts: Record<QueueStatusType, number> = {
    sepi: 0,
    sedang: 0,
    padat: 0,
    belum_diketahui: 0,
  };
  for (const row of queueRes.data ?? []) {
    if (!validSpbuIds.has(row.spbu_id)) continue;
    const st = row.status as QueueStatusType;
    if (st in queueCounts) queueCounts[st] += 1;
  }

  const fuelIdToCode = new Map<number, string>();
  for (const ft of fuelTypesRes.data ?? []) {
    fuelIdToCode.set(ft.id, ft.code);
  }

  const fuelAvailableCounts: Record<string, number> = {
    pertalite: 0,
    pertamax: 0,
    solar: 0,
  };
  for (const row of fuelsRes.data ?? []) {
    if (!validSpbuIds.has(row.spbu_id)) continue;
    if (row.status === "tersedia" || row.status === "terbatas") {
      const code = fuelIdToCode.get(row.fuel_type_id);
      if (code && code in fuelAvailableCounts) {
        fuelAvailableCounts[code] += 1;
      }
    }
  }

  const reports = reportsRes.data ?? [];
  const totalReports = reports.length;
  const verifiedReports = reports.filter((r) => r.status === "diverifikasi").length;

  return {
    totalSpbu,
    verifiedPertaminaSpbu,
    unverifiedSpbu,
    queueCounts,
    fuelAvailableCounts,
    totalReports,
    verifiedReports,
    configured: true,
  };
}

export interface SpbuFilterOptions {
  q?: string;
  province?: string;
  city?: string;
  queue?: string;
  fuel?: string;
  verifiedOnly?: boolean;
  includeInactive?: boolean;
}

export async function getAllSpbusWithDetails(
  filters: SpbuFilterOptions = {}
): Promise<SpbuWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();

  let spbuQuery = supabase
    .from("spbu")
    .select("*")
    .order("operator_verified", { ascending: false })
    .order("name", { ascending: true });

  if (!filters.includeInactive) {
    spbuQuery = spbuQuery.eq("is_active", true);
  }
  if (filters.province && filters.province !== "all") {
    spbuQuery = spbuQuery.eq("province", filters.province);
  }
  if (filters.city && filters.city !== "all") {
    spbuQuery = spbuQuery.eq("city", filters.city);
  }
  if (filters.verifiedOnly) {
    spbuQuery = spbuQuery.eq("operator_verified", true);
  }

  const [spbuRes, queueRes, fuelsRes, fuelTypesRes] = await Promise.all([
    spbuQuery,
    supabase.from("queue_status").select("spbu_id, status, updated_by, updated_at"),
    supabase.from("spbu_fuels").select("id, spbu_id, fuel_type_id, status, updated_by, updated_at"),
    supabase.from("fuel_types").select("id, code, name, provider").order("id", { ascending: true }),
  ]);

  const updaterIds = Array.from(
    new Set([
      ...(queueRes.data ?? []).map((q) => q.updated_by).filter((id): id is number => Boolean(id)),
      ...(fuelsRes.data ?? []).map((f) => f.updated_by).filter((id): id is number => Boolean(id)),
    ])
  );
  const updaterMap = new Map<number, string>();
  if (updaterIds.length > 0) {
    const { data: updaters } = await supabase
      .from("users")
      .select("id, name")
      .in("id", updaterIds);
    for (const u of updaters ?? []) {
      updaterMap.set(u.id, u.name);
    }
  }

  const fuelTypeMap = new Map<number, { code: string; name: string; provider: string }>();
  for (const ft of fuelTypesRes.data ?? []) {
    fuelTypeMap.set(ft.id, { code: ft.code, name: ft.name, provider: ft.provider });
  }

  const queueMap = new Map<
    number,
    { status: QueueStatusType; updated_by: number | null; updated_at: string }
  >();
  for (const q of queueRes.data ?? []) {
    queueMap.set(q.spbu_id, {
      status: q.status as QueueStatusType,
      updated_by: q.updated_by ?? null,
      updated_at: q.updated_at,
    });
  }

  const fuelsBySpbu = new Map<number, SpbuFuelItem[]>();
  for (const sf of fuelsRes.data ?? []) {
    const ft = fuelTypeMap.get(sf.fuel_type_id);
    if (!ft) continue;
    const list = fuelsBySpbu.get(sf.spbu_id) ?? [];
    list.push({
      id: sf.id,
      spbu_id: sf.spbu_id,
      fuel_type_id: sf.fuel_type_id,
      fuel_code: ft.code,
      fuel_name: ft.name,
      provider: ft.provider,
      status: sf.status as FuelStatusType,
      updated_by: sf.updated_by ?? null,
      updated_by_name: sf.updated_by ? updaterMap.get(sf.updated_by) ?? null : null,
      updated_at: sf.updated_at,
    });
    fuelsBySpbu.set(sf.spbu_id, list);
  }

  let results: SpbuWithDetails[] = (spbuRes.data ?? [])
    .filter((s) => isWithinBandarLampung(s.latitude, s.longitude))
    .map((s) => {
      const q = queueMap.get(s.id);
      return {
        ...s,
        queue_status: q?.status ?? "belum_diketahui",
        queue_updated_at: q?.updated_at ?? null,
        queue_updated_by: q?.updated_by ?? null,
        queue_updated_by_name: q?.updated_by ? updaterMap.get(q.updated_by) ?? null : null,
        fuels: (fuelsBySpbu.get(s.id) ?? []).sort((a, b) => a.fuel_type_id - b.fuel_type_id),
      };
    });

  if (filters.q) {
    const needle = filters.q.toLowerCase();
    results = results.filter(
      (s) =>
        s.name.toLowerCase().includes(needle) ||
        s.code.toLowerCase().includes(needle) ||
        s.address.toLowerCase().includes(needle) ||
        s.district.toLowerCase().includes(needle) ||
        s.city.toLowerCase().includes(needle)
    );
  }

  if (filters.queue && filters.queue !== "all") {
    results = results.filter((s) => s.queue_status === filters.queue);
  }

  if (filters.fuel && filters.fuel !== "all") {
    results = results.filter((s) =>
      s.fuels.some(
        (f) =>
          f.fuel_code === filters.fuel &&
          (f.status === "tersedia" || f.status === "terbatas")
      )
    );
  }

  return results;
}

export async function getSpbuById(id: number): Promise<SpbuWithDetails | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = getSupabaseAdmin();

  const [spbuRes, queueRes, fuelsRes, fuelTypesRes] = await Promise.all([
    supabase.from("spbu").select("*").eq("id", id).single(),
    supabase.from("queue_status").select("status, updated_by, updated_at").eq("spbu_id", id).maybeSingle(),
    supabase.from("spbu_fuels").select("id, spbu_id, fuel_type_id, status, updated_by, updated_at").eq("spbu_id", id),
    supabase.from("fuel_types").select("id, code, name, provider").order("id", { ascending: true }),
  ]);

  if (spbuRes.error || !spbuRes.data) return null;
  if (!isWithinBandarLampung(spbuRes.data.latitude, spbuRes.data.longitude)) return null;

  const updaterIds = Array.from(
    new Set([
      ...(queueRes.data?.updated_by ? [queueRes.data.updated_by] : []),
      ...(fuelsRes.data ?? []).map((f) => f.updated_by).filter((uid): uid is number => Boolean(uid)),
    ])
  );
  const updaterMap = new Map<number, string>();
  if (updaterIds.length > 0) {
    const { data: updaters } = await supabase
      .from("users")
      .select("id, name")
      .in("id", updaterIds);
    for (const u of updaters ?? []) {
      updaterMap.set(u.id, u.name);
    }
  }

  const fuelTypeMap = new Map<number, { code: string; name: string; provider: string }>();
  for (const ft of fuelTypesRes.data ?? []) {
    fuelTypeMap.set(ft.id, { code: ft.code, name: ft.name, provider: ft.provider });
  }

  const fuels: SpbuFuelItem[] = (fuelsRes.data ?? [])
    .map((sf): SpbuFuelItem | null => {
      const ft = fuelTypeMap.get(sf.fuel_type_id);
      if (!ft) return null;
      return {
        id: sf.id,
        spbu_id: sf.spbu_id,
        fuel_type_id: sf.fuel_type_id,
        fuel_code: ft.code,
        fuel_name: ft.name,
        provider: ft.provider,
        status: sf.status as FuelStatusType,
        updated_by: sf.updated_by ?? null,
        updated_by_name: sf.updated_by ? updaterMap.get(sf.updated_by) ?? null : null,
        updated_at: sf.updated_at,
      };
    })
    .filter((x): x is SpbuFuelItem => x !== null)
    .sort((a, b) => a.fuel_type_id - b.fuel_type_id);

  return {
    ...spbuRes.data,
    queue_status: (queueRes.data?.status as QueueStatusType) ?? "belum_diketahui",
    queue_updated_at: queueRes.data?.updated_at ?? null,
    queue_updated_by: queueRes.data?.updated_by ?? null,
    queue_updated_by_name: queueRes.data?.updated_by
      ? updaterMap.get(queueRes.data.updated_by) ?? null
      : null,
    fuels,
  };
}

export async function getReportsWithDetails(options: {
  userId?: number;
  spbuId?: number;
  status?: string;
  limit?: number;
} = {}): Promise<ReportWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (options.userId) query = query.eq("user_id", options.userId);
  if (options.spbuId) query = query.eq("spbu_id", options.spbuId);
  if (options.status && options.status !== "all") query = query.eq("status", options.status);
  if (options.limit) query = query.limit(options.limit);

  const { data: reports, error } = await query;
  if (error || !reports || reports.length === 0) return [];

  const userIds = Array.from(new Set(reports.map((r) => r.user_id)));
  const spbuIds = Array.from(new Set(reports.map((r) => r.spbu_id)));
  const reportIds = reports.map((r) => r.id);

  const [usersRes, spbusRes, fuelTypesRes, verifRes] = await Promise.all([
    supabase.from("users").select("id, name, email").in("id", userIds),
    supabase.from("spbu").select("id, name, code").in("id", spbuIds),
    supabase.from("fuel_types").select("id, name"),
    supabase.from("report_verifications").select("*").in("report_id", reportIds),
  ]);

  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u]));
  const spbuMap = new Map((spbusRes.data ?? []).map((s) => [s.id, s]));
  const fuelMap = new Map((fuelTypesRes.data ?? []).map((f) => [f.id, f.name]));

  const verifAdminIds = Array.from(new Set((verifRes.data ?? []).map((v) => v.admin_id)));
  const adminMap = new Map<number, string>();
  if (verifAdminIds.length > 0) {
    const { data: admins } = await supabase
      .from("users")
      .select("id, name")
      .in("id", verifAdminIds);
    for (const a of admins ?? []) adminMap.set(a.id, a.name);
  }

  const verifMap = new Map(
    (verifRes.data ?? []).map((v) => [
      v.report_id,
      {
        ...v,
        admin_name: adminMap.get(v.admin_id) ?? "Admin",
      },
    ])
  );

  return reports.map((r) => {
    const u = userMap.get(r.user_id);
    const s = spbuMap.get(r.spbu_id);
    return {
      ...r,
      user_name: u?.name ?? "Pengguna",
      user_email: u?.email ?? "",
      spbu_name: s?.name ?? `SPBU #${r.spbu_id}`,
      spbu_code: s?.code ?? "",
      fuel_name: r.fuel_type_id ? fuelMap.get(r.fuel_type_id) ?? null : null,
      verification: verifMap.get(r.id) ?? null,
    };
  });
}

export async function getQueueHistoryList(
  options:
    | number
    | {
        limit?: number;
        spbuId?: number;
        changedBy?: number;
        dateFrom?: string;
        dateTo?: string;
      } = 100
): Promise<QueueHistoryRecord[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();

  const opts = typeof options === "number" ? { limit: options } : options;
  const limit = opts.limit ?? 100;

  let query = supabase
    .from("queue_history")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (opts.spbuId) query = query.eq("spbu_id", opts.spbuId);
  if (opts.changedBy) query = query.eq("changed_by", opts.changedBy);
  if (opts.dateFrom) query = query.gte("created_at", `${opts.dateFrom}T00:00:00.000Z`);
  if (opts.dateTo) query = query.lte("created_at", `${opts.dateTo}T23:59:59.999Z`);

  const { data: history } = await query;
  if (!history || history.length === 0) return [];

  const spbuIds = Array.from(new Set(history.map((h) => h.spbu_id)));
  const userIds = Array.from(
    new Set(history.map((h) => h.changed_by).filter((id): id is number => id !== null))
  );

  const [spbusRes, usersRes] = await Promise.all([
    supabase.from("spbu").select("id, name, code").in("id", spbuIds),
    userIds.length > 0
      ? supabase.from("users").select("id, name, role").in("id", userIds)
      : Promise.resolve({ data: [] }),
  ]);

  const spbuMap = new Map((spbusRes.data ?? []).map((s) => [s.id, s]));
  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u]));

  return history.map((h) => {
    const u = h.changed_by ? userMap.get(h.changed_by) : undefined;
    return {
      ...h,
      spbu_name: spbuMap.get(h.spbu_id)?.name ?? `SPBU #${h.spbu_id}`,
      spbu_code: spbuMap.get(h.spbu_id)?.code ?? "",
      changed_by_name: h.changed_by ? u?.name ?? "Sistem" : "Sistem",
      changed_by_role: (u?.role as UserRole) ?? null,
    };
  });
}

export async function getFuelHistoryList(
  options: {
    limit?: number;
    spbuId?: number;
    changedBy?: number;
    dateFrom?: string;
    dateTo?: string;
  } = {}
): Promise<FuelHistoryRecord[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("fuel_history")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(options.limit ?? 100);

  if (options.spbuId) query = query.eq("spbu_id", options.spbuId);
  if (options.changedBy) query = query.eq("changed_by", options.changedBy);
  if (options.dateFrom) query = query.gte("created_at", `${options.dateFrom}T00:00:00.000Z`);
  if (options.dateTo) query = query.lte("created_at", `${options.dateTo}T23:59:59.999Z`);

  const { data: history } = await query;
  if (!history || history.length === 0) return [];

  const spbuIds = Array.from(new Set(history.map((h) => h.spbu_id)));
  const userIds = Array.from(
    new Set(history.map((h) => h.changed_by).filter((id): id is number => id !== null))
  );

  const [spbusRes, usersRes, fuelTypesRes] = await Promise.all([
    supabase.from("spbu").select("id, name, code").in("id", spbuIds),
    userIds.length > 0
      ? supabase.from("users").select("id, name, role").in("id", userIds)
      : Promise.resolve({ data: [] }),
    supabase.from("fuel_types").select("id, code, name"),
  ]);

  const spbuMap = new Map((spbusRes.data ?? []).map((s) => [s.id, s]));
  const userMap = new Map((usersRes.data ?? []).map((u) => [u.id, u]));
  const fuelMap = new Map((fuelTypesRes.data ?? []).map((f) => [f.id, f]));

  return history.map((h) => {
    const u = h.changed_by ? userMap.get(h.changed_by) : undefined;
    const f = fuelMap.get(h.fuel_type_id);
    return {
      ...h,
      spbu_name: spbuMap.get(h.spbu_id)?.name ?? `SPBU #${h.spbu_id}`,
      spbu_code: spbuMap.get(h.spbu_id)?.code ?? "",
      fuel_name: f?.name ?? `BBM #${h.fuel_type_id}`,
      fuel_code: f?.code ?? "",
      changed_by_name: h.changed_by ? u?.name ?? "Sistem" : "Sistem",
      changed_by_role: (u?.role as UserRole) ?? null,
    };
  });
}

export async function isPetugasAssignedToSpbu(
  petugasId: number,
  spbuId: number
): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("petugas_spbu_assignments")
    .select("id")
    .eq("petugas_id", petugasId)
    .eq("spbu_id", spbuId)
    .maybeSingle();
  return Boolean(data);
}

export async function getAssignedSpbusForPetugas(
  petugasId: number
): Promise<SpbuWithDetails[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();
  const { data: assignments } = await supabase
    .from("petugas_spbu_assignments")
    .select("spbu_id")
    .eq("petugas_id", petugasId);

  const assignedIds = new Set((assignments ?? []).map((a) => a.spbu_id));
  if (assignedIds.size === 0) return [];

  const all = await getAllSpbusWithDetails({ includeInactive: false });
  return all.filter((s) => assignedIds.has(s.id));
}

export async function getPetugasWithAssignments(): Promise<PetugasWithAssignments[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();

  const [usersRes, assignRes, spbusRes, qHistRes] = await Promise.all([
    supabase
      .from("users")
      .select("id, name, email, phone, role, is_active, last_login_at, created_at")
      .eq("role", "petugas")
      .order("id", { ascending: true }),
    supabase.from("petugas_spbu_assignments").select("petugas_id, spbu_id"),
    supabase.from("spbu").select("id, code, name, city, district"),
    supabase.from("queue_history").select("changed_by"),
  ]);

  const spbuMap = new Map((spbusRes.data ?? []).map((s) => [s.id, s]));
  const updatesCount = new Map<number, number>();
  for (const h of qHistRes.data ?? []) {
    if (h.changed_by) {
      updatesCount.set(h.changed_by, (updatesCount.get(h.changed_by) ?? 0) + 1);
    }
  }

  const assignByPetugas = new Map<number, PetugasWithAssignments["assigned_spbus"]>();
  for (const a of assignRes.data ?? []) {
    const s = spbuMap.get(a.spbu_id);
    if (!s) continue;
    const list = assignByPetugas.get(a.petugas_id) ?? [];
    list.push(s);
    assignByPetugas.set(a.petugas_id, list);
  }

  return (usersRes.data ?? []).map((u) => ({
    ...(u as PetugasWithAssignments),
    assigned_spbus: assignByPetugas.get(u.id) ?? [],
    total_updates: updatesCount.get(u.id) ?? 0,
  }));
}

export async function getActivityLogs(
  options: {
    limit?: number;
    userId?: number;
    role?: UserRole;
    dateFrom?: string;
    dateTo?: string;
  } = {}
): Promise<ActivityLogRecord[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("activity_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(options.limit ?? 100);

  if (options.userId) query = query.eq("user_id", options.userId);
  if (options.dateFrom) query = query.gte("created_at", `${options.dateFrom}T00:00:00.000Z`);
  if (options.dateTo) query = query.lte("created_at", `${options.dateTo}T23:59:59.999Z`);

  const { data: logs } = await query;
  if (!logs || logs.length === 0) return [];

  const userIds = Array.from(
    new Set(logs.map((l) => l.user_id).filter((id): id is number => id !== null))
  );
  const { data: users } =
    userIds.length > 0
      ? await supabase.from("users").select("id, name, role").in("id", userIds)
      : { data: [] };

  const userMap = new Map((users ?? []).map((u) => [u.id, u]));

  let mapped: ActivityLogRecord[] = logs.map((l) => {
    const u = l.user_id ? userMap.get(l.user_id) : undefined;
    return {
      ...l,
      user_name: u?.name ?? (l.user_id ? `User #${l.user_id}` : "Sistem"),
      user_role: (u?.role as UserRole) ?? null,
    };
  });

  if (options.role) {
    mapped = mapped.filter((l) => l.user_role === options.role);
  }

  return mapped;
}
