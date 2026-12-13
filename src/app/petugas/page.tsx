import { getSessionUser } from "@/lib/auth";
import {
  getAssignedSpbusForPetugas,
  getFuelHistoryList,
  getQueueHistoryList,
} from "@/lib/queries";
import { PetugasDashboardClient } from "@/components/petugas/PetugasDashboardClient";

export const dynamic = "force-dynamic";

export default async function PetugasDashboardPage() {
  const user = (await getSessionUser())!;
  const [assignedSpbus, recentQueueHistory, recentFuelHistory] = await Promise.all([
    getAssignedSpbusForPetugas(user.id),
    getQueueHistoryList({ changedBy: user.id, limit: 10 }),
    getFuelHistoryList({ changedBy: user.id, limit: 10 }),
  ]);

  return (
    <PetugasDashboardClient
      user={user}
      assignedSpbus={assignedSpbus}
      recentQueueHistory={recentQueueHistory}
      recentFuelHistory={recentFuelHistory}
    />
  );
}
