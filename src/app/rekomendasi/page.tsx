import { getSessionUser } from "@/lib/auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { RecommendationClient } from "@/components/recommendations/RecommendationClient";

export const dynamic = "force-dynamic";

export default async function RekomendasiPage() {
  const user = await getSessionUser();

  return (
    <div className="flex min-h-screen flex-col bg-slate-100">
      <Navbar user={user} />
      <main className="flex-1">
        <RecommendationClient />
      </main>
      <Footer />
    </div>
  );
}
