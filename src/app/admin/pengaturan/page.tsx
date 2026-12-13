import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";
import { ProfileForms } from "@/components/user/ProfileForms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
  const user = (await getSessionUser())!;
  const configured = isSupabaseConfigured();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B45]">Pengaturan</h1>
        <p className="mt-1 text-sm text-slate-600">
          Profil administrator, keamanan password, dan status konfigurasi server.
        </p>
      </div>

      <ProfileForms user={user} />

      <Card>
        <CardHeader>
          <CardTitle>Status Infrastruktur</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex items-center justify-between rounded-xl bg-[#F5F7FA] p-3">
            <span className="font-semibold text-[#142B45]">Koneksi Supabase PostgreSQL</span>
            <span className="font-bold text-[#00A859]">
              {configured ? "Terhubung" : "Belum Dikonfigurasi"}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-[#F5F7FA] p-3">
            <span className="font-semibold text-[#142B45]">Produk BBM Aktif</span>
            <span className="font-semibold text-[#00529C]">
              Pertalite, Pertamax, Solar (Pertamina)
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
