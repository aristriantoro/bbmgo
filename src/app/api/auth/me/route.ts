import { NextRequest, NextResponse } from "next/server";
import {
  getSessionUser,
  hashPassword,
  logActivity,
  verifyPassword,
} from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { changePasswordSchema, profileUpdateSchema } from "@/lib/validations";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, user: null }, { status: 401 });
  }
  return NextResponse.json({ ok: true, user });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Tidak terautentikasi." }, { status: 401 });
  }

  const body = await req.json();
  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("users")
    .update({
      name: parsed.data.name,
      phone: parsed.data.phone || null,
    })
    .eq("id", user.id)
    .select("id, name, email, phone, role, is_active, last_login_at, created_at")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }

  await logActivity({
    userId: user.id,
    action: "profile_update",
    entity: "users",
    entityId: user.id,
    description: "Memperbarui profil akun",
  });

  return NextResponse.json({ ok: true, user: data });
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Tidak terautentikasi." }, { status: 401 });
  }

  const body = await req.json();
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data: fullUser } = await supabase
    .from("users")
    .select("password_hash")
    .eq("id", user.id)
    .single();

  if (!fullUser) {
    return NextResponse.json({ ok: false, error: "Pengguna tidak ditemukan." }, { status: 404 });
  }

  const valid = await verifyPassword(parsed.data.currentPassword, fullUser.password_hash);
  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "Password saat ini tidak sesuai." },
      { status: 400 }
    );
  }

  const newHash = await hashPassword(parsed.data.newPassword);
  await supabase.from("users").update({ password_hash: newHash }).eq("id", user.id);

  await logActivity({
    userId: user.id,
    action: "password_change",
    entity: "users",
    entityId: user.id,
    description: "Mengubah password akun",
  });

  return NextResponse.json({ ok: true });
}
