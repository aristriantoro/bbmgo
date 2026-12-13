import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RecommendationClient } from "@/components/recommendations/RecommendationClient";

export const dynamic = "force-dynamic";

export default async function RekomendasiPage() {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FA]">
      <Navbar user={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-[#142B45] sm:text-3xl">
            Rekomendasi SPBU Alternatif
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Temukan SPBU terbaik berdasarkan jarak, kondisi antrean, dan kesesuaian produk BBM Pertamina yang tersedia.
          </p>
        </div>
        <RecommendationClient />
      </main>
      <Footer />
    </div>
  );
}
