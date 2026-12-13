import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, logActivity } from "@/lib/auth";
import { getQueueHistoryList, isPetugasAssignedToSpbu } from "@/lib/queries";
import { getSupabaseAdmin } from "@/lib/supabase";
import { queueUpdateSchema } from "@/lib/validations";

export async function GET() {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "petugas")) {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }
  const history = await getQueueHistoryList(
    user.role === "petugas" ? { limit: 100, changedBy: user.id } : { limit: 100 }
  );
  return NextResponse.json({ ok: true, data: history });
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "petugas")) {
    return NextResponse.json(
      { ok: false, error: "Akses ditolak. Hanya petugas atau admin yang dapat memperbarui antrean." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const parsed = queueUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data antrean tidak valid." },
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
  const { data: current } = await supabase
    .from("queue_status")
    .select("status")
    .eq("spbu_id", parsed.data.spbu_id)
    .maybeSingle();

  const nowIso = new Date().toISOString();
  const { error } = await supabase.from("queue_status").upsert(
    {
      spbu_id: parsed.data.spbu_id,
      status: parsed.data.status,
      updated_by: user.id,
      updated_at: nowIso,
    },
    { onConflict: "spbu_id" }
  );

  if (error) {
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui status antrean." },
      { status: 500 }
    );
  }

  const source = user.role === "petugas" ? "petugas" : "admin";
  await supabase.from("queue_history").insert({
    spbu_id: parsed.data.spbu_id,
    old_status: current?.status ?? null,
    new_status: parsed.data.status,
    changed_by: user.id,
    source,
  });

  await logActivity({
    userId: user.id,
    action: user.role === "admin" ? "queue_correction" : "queue_update",
    entity: "spbu",
    entityId: parsed.data.spbu_id,
    description:
      user.role === "admin"
        ? `Koreksi admin: antrean SPBU #${parsed.data.spbu_id} dari ${current?.status ?? "belum_diketahui"} menjadi ${parsed.data.status}`
        : `Petugas memperbarui antrean SPBU #${parsed.data.spbu_id} dari ${current?.status ?? "belum_diketahui"} menjadi ${parsed.data.status}`,
  });

  return NextResponse.json({ ok: true, updated_at: nowIso });
}
