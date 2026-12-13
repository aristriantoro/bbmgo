import { getSessionUser } from "@/lib/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { UsersManagerClient } from "@/components/admin/UsersManagerClient";
import type { SafeUser } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminPenggunaPage() {
  const admin = (await getSessionUser())!;
  let users: SafeUser[] = [];
  if (isSupabaseConfigured()) {
    const { data } = await getSupabaseAdmin()
      .from("users")
      .select("id, name, email, phone, role, is_active, last_login_at, created_at")
      .order("id", { ascending: true });
    users = (data ?? []) as SafeUser[];
  }
  return <UsersManagerClient initialUsers={users} currentAdminId={admin.id} />;
}
