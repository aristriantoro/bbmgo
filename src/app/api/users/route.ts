import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hashPassword, logActivity } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { adminCreateUserSchema } from "@/lib/validations";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("users")
    .select("id, name, email, phone, role, is_active, last_login_at, created_at")
    .order("id", { ascending: true });

  if (error) {
    return NextResponse.json({ ok: false, error: "Gagal memuat daftar pengguna." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, data: data ?? [] });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  const parsed = adminCreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data pengguna tidak valid." },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const supabase = getSupabaseAdmin();
  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ ok: false, error: "Email sudah terdaftar." }, { status: 409 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const { data: created, error } = await supabase
    .from("users")
    .insert({
      name: parsed.data.name,
      email,
      phone: parsed.data.phone || null,
      password_hash: passwordHash,
      role: parsed.data.role,
      is_active: true,
    })
    .select("id, name, email, phone, role, is_active, last_login_at, created_at")
    .single();

  if (error || !created) {
    return NextResponse.json({ ok: false, error: "Gagal menambah pengguna." }, { status: 500 });
  }

  await logActivity({
    userId: user.id,
    action: "user_create",
    entity: "users",
    entityId: created.id,
    description: `Menambahkan akun ${created.email} (${created.role})`,
  });

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}
