import { redirect } from "next/navigation";
import { getRedirectPathForRole, getSessionUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export default async function PetugasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "petugas") redirect(getRedirectPathForRole(user.role));

  return (
    <DashboardShell user={user} variant="petugas">
      {children}
    </DashboardShell>
  );
}
