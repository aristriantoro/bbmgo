import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, logActivity } from "@/lib/auth";
import { getReportsWithDetails } from "@/lib/queries";
import { checkRateLimit } from "@/lib/rate-limit";
import { getStorageBucket, getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { createReportSchema } from "@/lib/validations";

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function hasValidImageMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Tidak terautentikasi." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") ?? undefined;
  const spbuId = searchParams.get("spbuId") ? Number(searchParams.get("spbuId")) : undefined;

  const data = await getReportsWithDetails({
    userId: user.role === "admin" ? undefined : user.id,
    spbuId,
    status,
  });

  return NextResponse.json({ ok: true, count: data.length, data });
}

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { ok: false, error: "Database Supabase belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: "Silakan login terlebih dahulu." }, { status: 401 });
    }

    const rate = checkRateLimit(`report:user:${user.id}`, 10, 60 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Batas pengiriman laporan per jam tercapai. Coba lagi nanti." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const rawPayload = {
      spbu_id: formData.get("spbu_id"),
      fuel_type_id: formData.get("fuel_type_id") || null,
      report_type: formData.get("report_type"),
      description: formData.get("description"),
    };

    const parsed = createReportSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Data laporan tidak valid." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    let photoPath: string | null = null;
    const file = formData.get("photo");

    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { ok: false, error: "Ukuran foto maksimal 2 MB." },
          { status: 400 }
        );
      }
      const ext = ALLOWED_MIME[file.type];
      if (!ext) {
        return NextResponse.json(
          { ok: false, error: "Format foto harus JPG, PNG, atau WEBP." },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      if (!hasValidImageMagicBytes(buffer, file.type)) {
        return NextResponse.json(
          { ok: false, error: "File bukan gambar yang valid." },
          { status: 400 }
        );
      }

      const objectPath = `reports/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
      const bucket = getStorageBucket();
      const { error: uploadErr } = await supabase.storage
        .from(bucket)
        .upload(objectPath, buffer, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadErr) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Gagal mengunggah foto ke Supabase Storage. Pastikan bucket 'report-photos' sudah dibuat.",
          },
          { status: 500 }
        );
      }
      photoPath = objectPath;
    }

    const { data: created, error: insertErr } = await supabase
      .from("reports")
      .insert({
        user_id: user.id,
        spbu_id: parsed.data.spbu_id,
        fuel_type_id: parsed.data.fuel_type_id ?? null,
        report_type: parsed.data.report_type,
        description: parsed.data.description,
        photo_path: photoPath,
        status: "menunggu",
      })
      .select("*")
      .single();

    if (insertErr || !created) {
      if (photoPath) {
        await supabase.storage.from(getStorageBucket()).remove([photoPath]);
      }
      return NextResponse.json(
        { ok: false, error: "Gagal menyimpan laporan." },
        { status: 500 }
      );
    }

    await logActivity({
      userId: user.id,
      action: "report_create",
      entity: "reports",
      entityId: created.id,
      description: `Mengirim laporan (${parsed.data.report_type}) untuk SPBU #${parsed.data.spbu_id}`,
    });

    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan saat mengirim laporan." },
      { status: 500 }
    );
  }
}
