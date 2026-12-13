import { redirect } from "next/navigation";
import { getRedirectPathForRole, getSessionUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";

export const dynamic = "force-dynamic";

export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "user") redirect(getRedirectPathForRole(user.role));

  return (
    <DashboardShell user={user} variant="user">
      {children}
    </DashboardShell>
  );
}
