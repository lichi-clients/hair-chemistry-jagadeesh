"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  Scissors,
  Tag,
  Images,
  Users,
  MessageSquareQuote,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { adminLogoutAction } from "@/app/admin/actions";

const NAV_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/services", label: "Services", icon: Scissors },
  { href: "/admin/offers", label: "Offers", icon: Tag },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/stylists", label: "Stylists", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareQuote },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface AdminShellProps {
  adminEmail: string;
  modeLabel: string;
  children: React.ReactNode;
}

export function AdminShell({
  adminEmail,
  modeLabel,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="border-b border-gold/20 px-4 py-4">
          <BrandMark variant="light" showSubtitle />
          <p className="mt-2 truncate text-xs text-cream/80">{adminEmail}</p>
          <span className="mt-1 inline-block rounded border border-gold/30 bg-warm-black-soft px-2 py-0.5 text-[11px] font-semibold text-gold">
            {modeLabel}
          </span>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1 p-3">
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-gold font-bold text-ink"
                    : "text-cream/85 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-gold/20 p-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-lg border border-cream/20 px-3 py-2 text-xs font-semibold text-cream hover:bg-cream/10"
        >
          <ExternalLink className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
          <span>View Public Site</span>
        </Link>
        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-cream/10 px-3 py-2 text-xs font-semibold text-cream hover:bg-cream/20"
          >
            <LogOut className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream">
      <aside className="hidden w-64 shrink-0 bg-warm-black text-cream lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-gold/20 bg-warm-black px-4 text-cream lg:hidden">
          <Link href="/admin" className="font-display text-base font-semibold">
            Hair Chemistry Admin
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cream/20"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="border-b border-gold/20 bg-warm-black-soft text-cream lg:hidden">
            {navContent}
          </div>
        )}

        <div className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
