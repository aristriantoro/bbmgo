import { getAllSpbusWithDetails, getPetugasWithAssignments } from "@/lib/queries";
import { PetugasManagerClient } from "@/components/admin/PetugasManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminPetugasPage() {
  const [petugas, spbus] = await Promise.all([
    getPetugasWithAssignments(),
    getAllSpbusWithDetails({ includeInactive: false }),
  ]);

  return <PetugasManagerClient initialPetugas={petugas} allSpbus={spbus} />;
}
