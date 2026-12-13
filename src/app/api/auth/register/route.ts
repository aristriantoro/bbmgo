import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  hashPassword,
  logActivity,
  setSessionCookie,
  toSafeUser,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { registerSchema } from "@/lib/validations";
import type { UserRecord } from "@/types/database";

export async function POST(req: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { ok: false, error: "Database Supabase belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rate = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Terlalu banyak permintaan pendaftaran. Coba lagi nanti." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Data tidak valid" },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const supabase = getSupabaseAdmin();

    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { ok: false, error: "Email sudah terdaftar. Silakan login." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const { data: created, error } = await supabase
      .from("users")
      .insert({
        name: parsed.data.name,
        email,
        phone: parsed.data.phone || null,
        password_hash: passwordHash,
        role: "user",
        is_active: true,
        last_login_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error || !created) {
      return NextResponse.json(
        { ok: false, error: "Gagal membuat akun pengguna." },
        { status: 500 }
      );
    }

    const typedUser = created as UserRecord;
    const token = await createSessionToken({
      id: typedUser.id,
      role: typedUser.role,
      email: typedUser.email,
    });
    await setSessionCookie(token);

    await logActivity({
      userId: typedUser.id,
      action: "register",
      entity: "users",
      entityId: typedUser.id,
      description: "Pendaftaran akun pengguna baru",
      ipAddress: ip,
    });

    return NextResponse.json(
      { ok: true, user: toSafeUser(typedUser) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan saat mendaftar." },
      { status: 500 }
    );
  }
}
