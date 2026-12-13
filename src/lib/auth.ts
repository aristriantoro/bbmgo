import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type { SafeUser, UserRecord, UserRole } from "@/types/database";

const SESSION_COOKIE_NAME = "bbmgo_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24; // 24 jam

function getJwtSecret(): Uint8Array {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SESSION_SECRET wajib diatur pada mode produksi.");
    }
    return new TextEncoder().encode("bbmgo-dev-fallback-secret-change-in-prod-32chars");
  }
  return new TextEncoder().encode(secret);
}

/**
 * Verifikasi password dengan bcryptjs.
 * Mendukung hash PHP lama ($2y$) maupun hash Node.js ($2a$ / $2b$).
 */
export async function verifyPassword(
  plainPassword: string,
  storedHash: string
): Promise<boolean> {
  if (!plainPassword || !storedHash) return false;
  const normalizedHash = storedHash.startsWith("$2y$")
    ? "$2a$" + storedHash.slice(4)
    : storedHash;
  return bcrypt.compare(plainPassword, normalizedHash);
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, 10);
}

export interface SessionPayload {
  sub: string;
  role: UserRole;
  email: string;
}

export async function createSessionToken(user: {
  id: number;
  role: UserRole;
  email: string;
}): Promise<string> {
  return new SignJWT({
    sub: String(user.id),
    role: user.role,
    email: user.email,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function toSafeUser(user: UserRecord): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    is_active: user.is_active,
    last_login_at: user.last_login_at,
    created_at: user.created_at,
  };
}

/**
 * Mengambil user aktif dari cookie sesi dan memvalidasi langsung ke database
 * agar akun yang dinonaktifkan langsung kehilangan akses.
 */
export async function getSessionUser(): Promise<SafeUser | null> {
  try {
    if (!isSupabaseConfigured()) return null;
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId <= 0) return null;

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("users")
      .select("id, name, email, phone, role, is_active, last_login_at, created_at")
      .eq("id", userId)
      .single();

    if (error || !data || !data.is_active) {
      return null;
    }

    return data as SafeUser;
  } catch {
    return null;
  }
}

export function getRedirectPathForRole(role: UserRole): string {
  if (role === "admin") return "/admin";
  if (role === "petugas") return "/petugas";
  return "/dashboard";
}

export async function logActivity(params: {
  userId?: number | null;
  action: string;
  entity?: string;
  entityId?: number | null;
  description?: string;
  ipAddress?: string | null;
}): Promise<void> {
  try {
    if (!isSupabaseConfigured()) return;
    const supabase = getSupabaseAdmin();
    await supabase.from("activity_logs").insert({
      user_id: params.userId ?? null,
      action: params.action,
      entity: params.entity ?? null,
      entity_id: params.entityId ?? null,
      description: params.description ?? null,
      ip_address: params.ipAddress ?? null,
    });
  } catch {
    // Audit log failure should not break primary flow
  }
}
