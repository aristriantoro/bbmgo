import {
  getActivityLogs,
  getAllSpbusWithDetails,
  getFuelHistoryList,
  getQueueHistoryList,
} from "@/lib/queries";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { ActivityReportsClient } from "@/components/admin/ActivityReportsClient";
import type { SafeUser } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminRiwayatAntreanPage({
  searchParams,
}: {
  searchParams: Promise<{ petugasId?: string }>;
}) {
  const resolvedParams = await searchParams;
  const [queueHistory, fuelHistory, activityLogs, spbus] = await Promise.all([
    getQueueHistoryList({ limit: 200 }),
    getFuelHistoryList({ limit: 200 }),
    getActivityLogs({ limit: 200 }),
    getAllSpbusWithDetails({ includeInactive: true }),
  ]);

  let petugasList: SafeUser[] = [];
  if (isSupabaseConfigured()) {
    const { data } = await getSupabaseAdmin()
      .from("users")
      .select("id, name, email, phone, role, is_active, last_login_at, created_at")
      .in("role", ["petugas", "admin"])
      .order("name", { ascending: true });
    petugasList = (data ?? []) as SafeUser[];
  }

  return (
    <ActivityReportsClient
      queueHistory={queueHistory}
      fuelHistory={fuelHistory}
      activityLogs={activityLogs}
      spbus={spbus}
      petugasList={petugasList}
      initialPetugasId={resolvedParams.petugasId}
    />
  );
}
