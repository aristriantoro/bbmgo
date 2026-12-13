import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getStorageBucket, getSupabaseAdmin } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 401 });
  }

  const { id } = await context.params;
  const reportId = Number(id);
  if (!Number.isInteger(reportId) || reportId <= 0) {
    return NextResponse.json({ ok: false, error: "ID tidak valid." }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: report } = await supabase
    .from("reports")
    .select("user_id, photo_path")
    .eq("id", reportId)
    .single();

  if (!report || !report.photo_path) {
    return NextResponse.json({ ok: false, error: "Foto tidak ditemukan." }, { status: 404 });
  }

  if (user.role !== "admin" && report.user_id !== user.id) {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { data, error } = await supabase.storage
    .from(getStorageBucket())
    .download(report.photo_path);

  if (error || !data) {
    return NextResponse.json({ ok: false, error: "Gagal memuat foto." }, { status: 404 });
  }

  const arrayBuffer = await data.arrayBuffer();
  return new NextResponse(arrayBuffer, {
    headers: {
      "Content-Type": data.type || "image/jpeg",
      "Cache-Control": "private, max-age=300",
    },
  });
}
