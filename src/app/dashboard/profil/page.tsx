import { getSessionUser } from "@/lib/auth";
import { ProfileForms } from "@/components/user/ProfileForms";

export const dynamic = "force-dynamic";

export default async function ProfilPage() {
  const user = (await getSessionUser())!;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B45]">Profil &amp; Keamanan</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kelola informasi akun dan perbarui password Anda.
        </p>
      </div>
      <ProfileForms user={user} />
    </div>
  );
}
