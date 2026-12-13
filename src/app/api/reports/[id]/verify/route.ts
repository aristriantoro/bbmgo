import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, logActivity } from "@/lib/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { verifyReportSchema } from "@/lib/validations";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { id } = await context.params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId <= 0) {
    return NextResponse.json({ ok: false, error: "ID laporan tidak valid." }, { status: 400 });
  }

  const body = await req.json();
  const parsed = verifyReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Data verifikasi tidak valid." },
      { status: 400 }
    );
  }

  if (parsed.data.decision === "ditolak" && !parsed.data.note?.trim()) {
    return NextResponse.json(
      { ok: false, error: "Catatan penolakan wajib diisi." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data: report } = await supabase
    .from("reports")
    .select("*")
    .eq("id", reportId)
    .single();

  if (!report) {
    return NextResponse.json({ ok: false, error: "Laporan tidak ditemukan." }, { status: 404 });
  }

  if (report.status !== "menunggu") {
    return NextResponse.json(
      { ok: false, error: "Laporan ini sudah diverifikasi sebelumnya." },
      { status: 400 }
    );
  }

  const applyToSpbu = parsed.data.decision === "diverifikasi" && parsed.data.apply_to_spbu;

  const { error: verifErr } = await supabase.from("report_verifications").insert({
    report_id: reportId,
    admin_id: user.id,
    decision: parsed.data.decision,
    note: parsed.data.note?.trim() || null,
    applied_to_spbu: applyToSpbu,
  });

  if (verifErr) {
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan hasil verifikasi." },
      { status: 500 }
    );
  }

  await supabase
    .from("reports")
    .update({ status: parsed.data.decision })
    .eq("id", reportId);

  if (applyToSpbu) {
    if (report.report_type === "antrean_panjang") {
      const { data: currentQueue } = await supabase
        .from("queue_status")
        .select("status")
        .eq("spbu_id", report.spbu_id)
        .maybeSingle();

      await supabase.from("queue_status").upsert(
        {
          spbu_id: report.spbu_id,
          status: "padat",
          updated_by: user.id,
        },
        { onConflict: "spbu_id" }
      );

      await supabase.from("queue_history").insert({
        spbu_id: report.spbu_id,
        old_status: currentQueue?.status ?? null,
        new_status: "padat",
        changed_by: user.id,
        source: "laporan",
        report_id: reportId,
      });
    } else if (
      (report.report_type === "bbm_habis" || report.report_type === "bbm_tersedia") &&
      report.fuel_type_id
    ) {
      const newFuelStatus = report.report_type === "bbm_habis" ? "habis" : "tersedia";
      await supabase.from("spbu_fuels").upsert(
        {
          spbu_id: report.spbu_id,
          fuel_type_id: report.fuel_type_id,
          status: newFuelStatus,
          updated_by: user.id,
        },
        { onConflict: "spbu_id,fuel_type_id" }
      );
    }
  }

  await logActivity({
    userId: user.id,
    action: parsed.data.decision === "diverifikasi" ? "report_verify" : "report_reject",
    entity: "reports",
    entityId: reportId,
    description: `${parsed.data.decision === "diverifikasi" ? "Memverifikasi" : "Menolak"} laporan #${reportId}`,
  });

  return NextResponse.json({ ok: true });
}
