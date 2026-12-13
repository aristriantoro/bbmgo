import { NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const configured = isSupabaseConfigured();
  const urlRaw = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

  let urlHost: string | null = null;
  try {
    if (urlRaw) urlHost = new URL(urlRaw.trim()).host;
  } catch {
    urlHost = "INVALID_URL_FORMAT";
  }

  if (!configured) {
    return NextResponse.json({
      ok: false,
      configured: false,
      urlHost,
      error: "NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum terbaca.",
    });
  }

  try {
    const supabase = getSupabaseAdmin();
    const [spbuRes, usersRes, fuelRes] = await Promise.all([
      supabase.from("spbu").select("id", { count: "exact" }).limit(1),
      supabase.from("users").select("id", { count: "exact" }).limit(1),
      supabase.from("fuel_types").select("id", { count: "exact" }).limit(1),
    ]);

    return NextResponse.json({
      ok: !spbuRes.error && !usersRes.error,
      configured: true,
      urlHost,
      keyFormat: serviceKey.startsWith("eyJ")
        ? "jwt"
        : serviceKey.startsWith("sb_secret_")
          ? "sb_secret"
          : serviceKey.startsWith("sb_publishable_")
            ? "sb_publishable_WRONG_KEY"
            : "unknown",
      spbuCount: spbuRes.count ?? 0,
      spbuStatus: spbuRes.status,
      spbuError: spbuRes.error
        ? { message: spbuRes.error.message, code: spbuRes.error.code, hint: spbuRes.error.hint }
        : null,
      usersCount: usersRes.count ?? 0,
      usersStatus: usersRes.status,
      usersError: usersRes.error
        ? { message: usersRes.error.message, code: usersRes.error.code, hint: usersRes.error.hint }
        : null,
      fuelTypesCount: fuelRes.count ?? 0,
      fuelTypesError: fuelRes.error
        ? { message: fuelRes.error.message, code: fuelRes.error.code }
        : null,
    });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      configured: true,
      urlHost,
      error: err instanceof Error ? err.message : "Unknown error",
    });
  }
}
