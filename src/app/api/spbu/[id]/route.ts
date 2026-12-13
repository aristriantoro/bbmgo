import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, logActivity } from "@/lib/auth";
import { getSpbuById } from "@/lib/queries";
import { getSupabaseAdmin } from "@/lib/supabase";
import { spbuSchema } from "@/lib/validations";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const spbuId = Number(id);
  if (!Number.isInteger(spbuId) || spbuId <= 0) {
    return NextResponse.json({ ok: false, error: "ID SPBU tidak valid." }, { status: 400 });
  }

  const spbu = await getSpbuById(spbuId);
  if (!spbu) {
    return NextResponse.json({ ok: false, error: "SPBU tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, data: spbu });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const spbuId = Number(id);
  if (!Number.isInteger(spbuId) || spbuId <= 0) {
    return NextResponse.json({ ok: false, error: "ID SPBU tidak valid." }, { status: 400 });
  }

  const body = await req.json();
  const parsed = spbuSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data SPBU tidak valid" },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data: updated, error } = await supabase
    .from("spbu")
    .update({
      ...parsed.data,
      province: "Lampung",
      city: "Bandar Lampung",
      is_demo: false,
    })
    .eq("id", spbuId)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui data SPBU." },
      { status: 400 }
    );
  }

  await logActivity({
    userId: user.id,
    action: "spbu_update",
    entity: "spbu",
    entityId: spbuId,
    description: `Memperbarui SPBU ${updated.name} (${updated.code})`,
  });

  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const spbuId = Number(id);
  if (!Number.isInteger(spbuId) || spbuId <= 0) {
    return NextResponse.json({ ok: false, error: "ID SPBU tidak valid." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("spbu").delete().eq("id", spbuId);
  if (error) {
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus SPBU." },
      { status: 500 }
    );
  }

  await logActivity({
    userId: user.id,
    action: "spbu_delete",
    entity: "spbu",
    entityId: spbuId,
    description: `Menghapus SPBU #${spbuId}`,
  });

  return NextResponse.json({ ok: true });
}
