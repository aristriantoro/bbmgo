import { getSessionUser } from "@/lib/auth";
import { ProfileForms } from "@/components/user/ProfileForms";

export const dynamic = "force-dynamic";

export default async function PetugasProfilPage() {
  const user = (await getSessionUser())!;
  return <ProfileForms user={user} />;
}
