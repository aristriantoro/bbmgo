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
    <div className="flex min-h-screen flex-col bg-[#F5F7FA]">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-[#142B45] sm:text-3xl">
            Peta Lokasi SPBU
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Jelajahi lokasi SPBU nyata dari database, pantau kondisi antrean, dan cek ketersediaan BBM Pertamina.
          </p>
        </div>
        <MapExplorerClient initialSpbus={spbus} />
      </main>
      <Footer />
    </div>
  );
}
