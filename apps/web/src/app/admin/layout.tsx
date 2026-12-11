import { redirect } from "next/navigation";
import { AdminNav } from "@/components/AdminNav";
import { ENTITLEMENTS } from "@/lib/rbac";
import { getSessionUser } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (!user.entitlements.includes(ENTITLEMENTS.ADMIN_PANEL)) redirect("/");

  return (
    <div className="flex min-h-screen flex-col bg-[#0f241a] text-[#eef4ea]">
      <AdminNav entitlements={user.entitlements} />
      <div className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">{children}</div>
    </div>
  );
}
