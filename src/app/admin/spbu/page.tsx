import { getAllSpbusWithDetails } from "@/lib/queries";
import { SpbuManagerClient } from "@/components/admin/SpbuManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminSpbuPage() {
  const spbus = await getAllSpbusWithDetails({ includeInactive: true });
  return <SpbuManagerClient initialSpbus={spbus} />;
}
