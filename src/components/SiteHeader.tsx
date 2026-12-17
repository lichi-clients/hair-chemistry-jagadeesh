"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Calendar, Phone } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { SALON_INFO } from "@/lib/constants";

interface SiteHeaderProps {
  showStylists?: boolean;
  phoneDisplay?: string;
  phoneHref?: string;
}

export function SiteHeader({
  showStylists = false,
  phoneDisplay = SALON_INFO.phoneDisplay,
  phoneHref = SALON_INFO.phoneHref,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Services" },
    { href: "/offers", label: "Offers" },
    { href: "/gallery", label: "Gallery" },
    ...(showStylists ? [{ href: "/stylists", label: "Stylists" }] : []),
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-gold/20 bg-warm-black/95 text-cream backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-18 sm:px-6 lg:px-8">
        <BrandMark variant="light" showSubtitle />

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                  active
                    ? "bg-cream/10 text-gold"
                    : "text-cream/85 hover:bg-cream/8 hover:text-cream"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href={phoneHref}
            className="hidden items-center gap-1.5 rounded-lg border border-cream/20 px-3 py-2 text-xs font-semibold text-cream transition-colors hover:border-gold/50 hover:bg-cream/10 xl:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>{phoneDisplay}</span>
          </a>

          <Link
            href="/book"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3.5 py-2 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream sm:px-4"
          >
            <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Book Appointment</span>
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-cream/20 text-cream transition-colors hover:bg-cream/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-gold/20 bg-warm-black-soft px-4 pb-5 pt-3 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg px-3.5 py-2.5 text-base font-medium transition-colors ${
                    active
                      ? "bg-cream/10 text-gold"
                      : "text-cream/85 hover:bg-cream/8 hover:text-cream"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-cream/15 pt-4">
            <a
              href={phoneHref}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-cream/25 px-4 py-2.5 text-sm font-semibold text-cream"
            >
              <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Call {phoneDisplay}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
