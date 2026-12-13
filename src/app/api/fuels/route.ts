import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, logActivity } from "@/lib/auth";
import { isPetugasAssignedToSpbu } from "@/lib/queries";
import { getSupabaseAdmin } from "@/lib/supabase";
import { fuelUpdateSchema } from "@/lib/validations";

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "petugas")) {
    return NextResponse.json(
      { ok: false, error: "Akses ditolak. Hanya petugas atau admin yang dapat memperbarui ketersediaan BBM." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = fuelUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data BBM tidak valid." },
      { status: 400 }
    );
  }

  if (user.role === "petugas") {
    const assigned = await isPetugasAssignedToSpbu(user.id, parsed.data.spbu_id);
    if (!assigned) {
      return NextResponse.json(
        { ok: false, error: "Anda tidak memiliki penugasan untuk SPBU ini." },
        { status: 403 }
      );
    }
  }

  const supabase = getSupabaseAdmin();
  const { data: currentFuels } = await supabase
    .from("spbu_fuels")
    .select("fuel_type_id, status")
    .eq("spbu_id", parsed.data.spbu_id);

  const currentMap = new Map<number, string>();
  for (const cf of currentFuels ?? []) {
    currentMap.set(cf.fuel_type_id, cf.status);
  }

  const nowIso = new Date().toISOString();
  const rows = parsed.data.fuels.map((f) => ({
    spbu_id: parsed.data.spbu_id,
    fuel_type_id: f.fuel_type_id,
    status: f.status,
    updated_by: user.id,
    updated_at: nowIso,
  }));

  const { error } = await supabase
    .from("spbu_fuels")
    .upsert(rows, { onConflict: "spbu_id,fuel_type_id" });

  if (error) {
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui ketersediaan BBM." },
      { status: 500 }
    );
  }

  const source = user.role === "petugas" ? "petugas" : "admin";
  const historyRows = parsed.data.fuels.map((f) => ({
    spbu_id: parsed.data.spbu_id,
    fuel_type_id: f.fuel_type_id,
    old_status: currentMap.get(f.fuel_type_id) ?? null,
    new_status: f.status,
    changed_by: user.id,
    source,
  }));

  if (historyRows.length > 0) {
    await supabase.from("fuel_history").insert(historyRows);
  }

  await logActivity({
    userId: user.id,
    action: user.role === "admin" ? "fuel_correction" : "fuel_update",
    entity: "spbu",
    entityId: parsed.data.spbu_id,
    description:
      user.role === "admin"
        ? `Koreksi admin: status BBM pada SPBU #${parsed.data.spbu_id}`
        : `Petugas memperbarui status BBM pada SPBU #${parsed.data.spbu_id}`,
  });

  return NextResponse.json({ ok: true, updated_at: nowIso });
}
