import { NextResponse } from "next/server";
import { clearSessionCookie, getSessionUser, logActivity } from "@/lib/auth";

export async function POST() {
  const user = await getSessionUser();
  if (user) {
    await logActivity({
      userId: user.id,
      action: "logout",
      entity: "users",
      entityId: user.id,
      description: "Logout",
    });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
