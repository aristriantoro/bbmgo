import { getAllSpbusWithDetails, getFuelTypes } from "@/lib/queries";
import { FuelManagerClient } from "@/components/admin/FuelManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminBbmPage() {
  const [spbus, fuelTypes] = await Promise.all([
    getAllSpbusWithDetails(),
    getFuelTypes(),
  ]);
  return <FuelManagerClient initialSpbus={spbus} fuelTypes={fuelTypes} />;
}
