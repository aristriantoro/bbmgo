import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hashPassword, logActivity } from "@/lib/auth";
import { isWithinBandarLampung } from "@/lib/geo";
import { getPetugasWithAssignments } from "@/lib/queries";
import { getSupabaseAdmin } from "@/lib/supabase";
import { adminCreateUserSchema } from "@/lib/validations";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const data = await getPetugasWithAssignments();
  return NextResponse.json({ ok: true, data });
}

export async function POST(req: NextRequest) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const body = await req.json();
  const parsed = adminCreateUserSchema.safeParse({ ...body, role: "petugas" });
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data petugas tidak valid." },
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
      role: "petugas",
      is_active: true,
    })
    .select("id, name, email, phone, role, is_active, last_login_at, created_at")
    .single();

  if (error || !created) {
    return NextResponse.json({ ok: false, error: "Gagal membuat akun petugas." }, { status: 500 });
  }

  const spbuIds = Array.isArray(body.spbu_ids)
    ? body.spbu_ids.map(Number).filter((n: number) => Number.isInteger(n) && n > 0)
    : [];

  if (spbuIds.length > 0) {
    const { data: validSpbus } = await supabase
      .from("spbu")
      .select("id, latitude, longitude, is_active")
      .in("id", spbuIds);

    const allowedIds = new Set(
      (validSpbus ?? [])
        .filter((s) => s.is_active && isWithinBandarLampung(s.latitude, s.longitude))
        .map((s) => s.id)
    );
    const filteredSpbuIds = spbuIds.filter((id: number) => allowedIds.has(id));

    if (filteredSpbuIds.length > 0) {
      await supabase.from("petugas_spbu_assignments").insert(
        filteredSpbuIds.map((spbuId: number) => ({
          petugas_id: created.id,
          spbu_id: spbuId,
          assigned_by: admin.id,
        }))
      );
    }
  }

  await logActivity({
    userId: admin.id,
    action: "petugas_create",
    entity: "users",
    entityId: created.id,
    description: `Menambahkan akun petugas ${created.name} (${created.email}) dengan ${spbuIds.length} penugasan SPBU`,
  });

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}
