import { getReportsWithDetails } from "@/lib/queries";
import { VerifyReportsClient } from "@/components/admin/VerifyReportsClient";

export const dynamic = "force-dynamic";

export default async function AdminVerifikasiPage() {
  const pending = await getReportsWithDetails({ status: "menunggu" });
  return <VerifyReportsClient pendingReports={pending} />;
}
