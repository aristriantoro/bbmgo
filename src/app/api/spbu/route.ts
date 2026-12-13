import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, logActivity } from "@/lib/auth";
import { haversineKm } from "@/lib/geo";
import { getAllSpbusWithDetails, getFuelTypes } from "@/lib/queries";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { spbuSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? undefined;
    const province = searchParams.get("province") ?? undefined;
    const city = searchParams.get("city") ?? undefined;
    const queue = searchParams.get("queue") ?? undefined;
    const fuel = searchParams.get("fuel") ?? undefined;
    const verifiedOnly = searchParams.get("verified") === "true";
    const includeInactive = searchParams.get("includeInactive") === "true";

    let list = await getAllSpbusWithDetails({
      q,
      province,
      city,
      queue,
      fuel,
      verifiedOnly,
      includeInactive,
    });

    const latParam = searchParams.get("lat");
    const lngParam = searchParams.get("lng");
    if (latParam && lngParam) {
      const lat = Number(latParam);
      const lng = Number(lngParam);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        list = list
          .map((s) => ({
            ...s,
            distance_km: haversineKm(lat, lng, s.latitude, s.longitude),
          }))
          .sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
      }
    }

    return NextResponse.json({ ok: true, count: list.length, data: list });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Gagal mengambil data SPBU." },
      { status: 500 }
    );
  }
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
    if (!user || user.role !== "admin") {
      return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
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
    const { data: created, error } = await supabase
      .from("spbu")
      .insert({
        ...parsed.data,
        province: "Lampung",
        city: "Bandar Lampung",
        source: "admin_manual",
        is_demo: false,
      })
      .select("*")
      .single();

    if (error || !created) {
      return NextResponse.json(
        {
          ok: false,
          error: error?.message?.includes("duplicate")
            ? "Kode SPBU sudah digunakan."
            : "Gagal menambahkan SPBU.",
        },
        { status: 400 }
      );
    }

    const fuelTypes = await getFuelTypes();
    await Promise.all([
      supabase.from("queue_status").insert({
        spbu_id: created.id,
        status: "belum_diketahui",
        updated_by: user.id,
      }),
      supabase.from("spbu_fuels").insert(
        fuelTypes.map((ft) => ({
          spbu_id: created.id,
          fuel_type_id: ft.id,
          status: "belum_diketahui",
          updated_by: user.id,
        }))
      ),
    ]);

    await logActivity({
      userId: user.id,
      action: "spbu_create",
      entity: "spbu",
      entityId: created.id,
      description: `Menambahkan SPBU ${created.name} (${created.code})`,
    });

    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan saat menyimpan SPBU." },
      { status: 500 }
    );
  }
}
