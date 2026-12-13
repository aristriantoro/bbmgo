import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getActivityLogs, getFuelHistoryList, getQueueHistoryList } from "@/lib/queries";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user || (user.role !== "admin" && user.role !== "petugas")) {
    return NextResponse.json({ ok: false, error: "Akses ditolak." }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const spbuId = searchParams.get("spbuId") ? Number(searchParams.get("spbuId")) : undefined;
  const petugasId =
    user.role === "petugas"
      ? user.id
      : searchParams.get("petugasId")
        ? Number(searchParams.get("petugasId"))
        : undefined;
  const dateFrom = searchParams.get("dateFrom") || undefined;
  const dateTo = searchParams.get("dateTo") || undefined;

  const [queueHistory, fuelHistory, activityLogs] = await Promise.all([
    getQueueHistoryList({ limit: 150, spbuId, changedBy: petugasId, dateFrom, dateTo }),
    getFuelHistoryList({ limit: 150, spbuId, changedBy: petugasId, dateFrom, dateTo }),
    user.role === "admin"
      ? getActivityLogs({ limit: 150, userId: petugasId, dateFrom, dateTo })
      : getActivityLogs({ limit: 100, userId: user.id, dateFrom, dateTo }),
  ]);

  return NextResponse.json({
    ok: true,
    data: {
      queueHistory,
      fuelHistory,
      activityLogs,
    },
  });
}
