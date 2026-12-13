import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, logActivity } from "@/lib/auth";
import { isWithinBandarLampung } from "@/lib/geo";
import { getSupabaseAdmin } from "@/lib/supabase";
import { petugasAssignmentSchema } from "@/lib/validations";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const petugasId = Number(id);
  if (!Number.isInteger(petugasId) || petugasId <= 0) {
    return NextResponse.json({ ok: false, error: "ID petugas tidak valid." }, { status: 400 });
  }

  const body = await req.json();
  const parsed = petugasAssignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Daftar SPBU tidak valid." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data: targetUser } = await supabase
    .from("users")
    .select("id, name, role")
    .eq("id", petugasId)
    .maybeSingle();

  if (!targetUser || targetUser.role !== "petugas") {
    return NextResponse.json(
      { ok: false, error: "Akun petugas tidak ditemukan." },
      { status: 404 }
    );
  }

  const uniqueSpbuIds = Array.from(new Set(parsed.data.spbu_ids));

  if (uniqueSpbuIds.length > 0) {
    const { data: targetSpbus } = await supabase
      .from("spbu")
      .select("id, latitude, longitude, is_active")
      .in("id", uniqueSpbuIds);

    const allValid =
      (targetSpbus ?? []).length === uniqueSpbuIds.length &&
      (targetSpbus ?? []).every(
        (s) => s.is_active && isWithinBandarLampung(s.latitude, s.longitude)
      );

    if (!allValid) {
      return NextResponse.json(
        { ok: false, error: "Hanya SPBU aktif di wilayah Kota Bandar Lampung yang dapat ditugaskan." },
        { status: 400 }
      );
    }
  }

  const { error: delErr } = await supabase
    .from("petugas_spbu_assignments")
    .delete()
    .eq("petugas_id", petugasId);

  if (delErr) {
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui penugasan SPBU." },
      { status: 500 }
    );
  }

  if (uniqueSpbuIds.length > 0) {
    const { error: insErr } = await supabase
      .from("petugas_spbu_assignments")
      .insert(
        uniqueSpbuIds.map((spbuId) => ({
          petugas_id: petugasId,
          spbu_id: spbuId,
          assigned_by: admin.id,
        }))
      );

    if (insErr) {
      return NextResponse.json(
        { ok: false, error: "Gagal menyimpan penugasan SPBU baru." },
        { status: 500 }
      );
    }
  }

  await logActivity({
    userId: admin.id,
    action: "petugas_assign_spbu",
    entity: "users",
    entityId: petugasId,
    description: `Mengatur penugasan ${uniqueSpbuIds.length} SPBU untuk petugas ${targetUser.name}`,
  });

  return NextResponse.json({ ok: true, count: uniqueSpbuIds.length });
}
