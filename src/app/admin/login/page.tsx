import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth";
import { getDataMode, isAdminLocked } from "@/lib/data";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const locked = isAdminLocked();
  const mode = getDataMode();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-beige-border bg-cream-card p-6 shadow-md sm:p-8">
        <div className="flex flex-col items-center text-center">
          <BrandMark variant="dark" showSubtitle />
          <h1 className="mt-5 font-display text-2xl font-semibold text-ink">
            Salon Admin Panel
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-deep-gold">
            Mode:{" "}
            {mode === "local"
              ? "Local Development"
              : mode === "supabase"
                ? "Supabase"
                : "Locked"}
          </p>
        </div>

        <div className="mt-6">
          <AdminLoginForm isLocked={locked} />
        </div>

        <div className="mt-6 border-t border-beige-border pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-deep-gold hover:underline"
          >
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
