import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminSession } from "@/lib/auth";
import { getDataMode } from "@/lib/data";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel",
    template: "%s | Hair Chemistry Admin",
  },
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const mode = getDataMode();
  const modeLabel =
    mode === "local" ? "Local Dev Mode" : mode === "supabase" ? "Supabase" : "Locked";

  return (
    <AdminShell adminEmail={session.email} modeLabel={modeLabel}>
      {children}
    </AdminShell>
  );
}
