import { getAllSpbusWithDetails } from "@/lib/queries";
import { QueueManagerClient } from "@/components/admin/QueueManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminAntreanPage() {
  const spbus = await getAllSpbusWithDetails();
  return <QueueManagerClient initialSpbus={spbus} />;
}
