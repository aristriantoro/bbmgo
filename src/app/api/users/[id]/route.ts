import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hashPassword, logActivity } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { adminUpdateUserSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const targetId = Number(id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json({ ok: false, error: "ID pengguna tidak valid." }, { status: 400 });
  }

  const body = await req.json();
  const parsed = adminUpdateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 }
    );
  }

  if (targetId === admin.id && parsed.data.is_active === false) {
    return NextResponse.json(
      { ok: false, error: "Anda tidak dapat menonaktifkan akun sendiri." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.name) updates.name = parsed.data.name;
  if (parsed.data.email) updates.email = parsed.data.email.toLowerCase();
  if (parsed.data.phone !== undefined) updates.phone = parsed.data.phone || null;
  if (typeof parsed.data.is_active === "boolean") updates.is_active = parsed.data.is_active;
  if (parsed.data.role) updates.role = parsed.data.role;
  if (parsed.data.reset_password) {
    updates.password_hash = await hashPassword(parsed.data.reset_password);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ ok: false, error: "Tidak ada perubahan." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (updates.email) {
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("email", updates.email)
      .neq("id", targetId)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ ok: false, error: "Email sudah digunakan akun lain." }, { status: 409 });
    }
  }

  const { data: updated, error } = await supabase
    .from("users")
    .update(updates)
    .eq("id", targetId)
    .select("id, name, email, phone, role, is_active, last_login_at, created_at")
    .single();

  if (error || !updated) {
    return NextResponse.json({ ok: false, error: "Gagal memperbarui pengguna." }, { status: 500 });
  }

  await logActivity({
    userId: admin.id,
    action: "user_update",
    entity: "users",
    entityId: targetId,
    description: `Memperbarui akun #${targetId} (${Object.keys(updates).join(", ")})`,
  });

  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const targetId = Number(id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json({ ok: false, error: "ID pengguna tidak valid." }, { status: 400 });
  }

  if (targetId === admin.id) {
    return NextResponse.json(
      { ok: false, error: "Anda tidak dapat menghapus akun sendiri." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data: targetUser } = await supabase
    .from("users")
    .select("id, name, email, role")
    .eq("id", targetId)
    .maybeSingle();

  if (!targetUser) {
    return NextResponse.json({ ok: false, error: "Akun tidak ditemukan." }, { status: 404 });
  }

  // Cek apakah akun pernah memverifikasi laporan (FK ON DELETE RESTRICT)
  const { count: verifCount } = await supabase
    .from("report_verifications")
    .select("id", { count: "exact", head: true })
    .eq("admin_id", targetId);

  if ((verifCount ?? 0) > 0) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Akun ini memiliki riwayat verifikasi laporan. Gunakan fitur Nonaktifkan Akun untuk menjaga integritas audit.",
      },
      { status: 409 }
    );
  }

  // Hapus penugasan SPBU terlebih dahulu jika petugas
  await supabase.from("petugas_spbu_assignments").delete().eq("petugas_id", targetId);

  const { error } = await supabase.from("users").delete().eq("id", targetId);
  if (error) {
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus akun. Anda dapat menonaktifkannya sebagai alternatif aman." },
      { status: 500 }
    );
  }

  await logActivity({
    userId: admin.id,
    action: "user_delete",
    entity: "users",
    entityId: targetId,
    description: `Menghapus akun ${targetUser.email} (${targetUser.role})`,
  });

  return NextResponse.json({ ok: true });
}
