import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  logActivity,
  setSessionCookie,
  toSafeUser,
  verifyPassword,
} from "@/lib/auth";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { loginSchema } from "@/lib/validations";
import type { UserRecord } from "@/types/database";

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { ok: false, error: "Database Supabase belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Input tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    const ipLimit = checkRateLimit(`login:ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Terlalu banyak percobaan login. Coba lagi dalam ${ipLimit.retryAfterSec} detik.`,
        },
        { status: 429 }
      );
    }

    const pairKey = `login:pair:${ip}:${email}`;
    const pairLimit = checkRateLimit(pairKey, 5, 15 * 60 * 1000);
    if (!pairLimit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Akun sementara dikunci karena gagal login berulang. Coba lagi dalam ${pairLimit.retryAfterSec} detik.`,
        },
        { status: 429 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error || !user) {
      return NextResponse.json(
        { ok: false, error: "Email atau password salah." },
        { status: 401 }
      );
    }

    const typedUser = user as UserRecord;
    const valid = await verifyPassword(parsed.data.password, typedUser.password_hash);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "Email atau password salah." },
        { status: 401 }
      );
    }

    if (!typedUser.is_active) {
      return NextResponse.json(
        { ok: false, error: "Akun Anda dinonaktifkan. Hubungi administrator." },
        { status: 403 }
      );
    }

    resetRateLimit(pairKey);

    await supabase
      .from("users")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", typedUser.id);

    const token = await createSessionToken({
      id: typedUser.id,
      role: typedUser.role,
      email: typedUser.email,
    });
    await setSessionCookie(token);

    await logActivity({
      userId: typedUser.id,
      action: "login",
      entity: "users",
      entityId: typedUser.id,
      description: `Login berhasil (${typedUser.role})`,
      ipAddress: ip,
    });

    return NextResponse.json({
      ok: true,
      user: toSafeUser(typedUser),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan saat memproses login." },
      { status: 500 }
    );
  }
}
