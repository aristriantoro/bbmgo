import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getAssignedSpbusForPetugas } from "@/lib/queries";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "petugas") {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const spbus = await getAssignedSpbusForPetugas(user.id);
  return NextResponse.json({ ok: true, count: spbus.length, data: spbus });
}
