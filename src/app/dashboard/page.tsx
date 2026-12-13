import { getSessionUser } from "@/lib/auth";
import { getAllSpbusWithDetails, getPublicStats } from "@/lib/queries";
import { UserInfoDashboardClient } from "@/components/user/UserInfoDashboardClient";

export const dynamic = "force-dynamic";

export default async function UserDashboardPage() {
  const user = (await getSessionUser())!;
  const [stats, spbus] = await Promise.all([
    getPublicStats(),
    getAllSpbusWithDetails({ includeInactive: false }),
  ]);

  return <UserInfoDashboardClient user={user} stats={stats} spbus={spbus} />;
}
