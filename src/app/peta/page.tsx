import { getSessionUser } from "@/lib/auth";
import { getAllSpbusWithDetails } from "@/lib/queries";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MapExplorerClient } from "@/components/map/MapExplorerClient";

export const dynamic = "force-dynamic";

export default async function PetaSpbuPage() {
  const [user, spbus] = await Promise.all([
    getSessionUser(),
    getAllSpbusWithDetails(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <Navbar user={user} />
      <main className="flex-1">
        <MapExplorerClient initialSpbus={spbus} />
      </main>
      <Footer />
    </div>
  );
}
