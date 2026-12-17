"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPin,
  Phone,
  Clock,
  Calendar,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { SALON_INFO, buildDirectionsUrl } from "@/lib/constants";

interface SiteFooterProps {
  showStylists?: boolean;
  phoneDisplay?: string;
  phoneHref?: string;
  whatsappNumber?: string;
  hours?: string;
  instagramEnabled?: boolean;
  instagramHandle?: string;
}

export function SiteFooter({
  showStylists = false,
  phoneDisplay = SALON_INFO.phoneDisplay,
  phoneHref = SALON_INFO.phoneHref,
  hours = "",
  instagramEnabled = false,
  instagramHandle = SALON_INFO.defaultInstagramHandle,
}: SiteFooterProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const quickLinks = [
    { href: "/", label: "Home" },
    { href: "/services", label: "Services" },
    { href: "/offers", label: "Offers" },
    { href: "/gallery", label: "Gallery" },
    ...(showStylists ? [{ href: "/stylists", label: "Stylists" }] : []),
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  const categoryLinks = [
    { href: "/services?category=Men", label: "Men's Hair & Beard" },
    { href: "/services?category=Women", label: "Women's Styling & Smoothing" },
    { href: "/services?category=Occasion", label: "Bridal & Occasion" },
    { href: "/services?category=Care", label: "Hair Wash & Care" },
  ];

  const cleanInstagram = instagramHandle.replace(/^@/, "").trim();

  return (
    <footer className="border-t border-gold/25 bg-warm-black pb-24 text-cream md:pb-10">
      {/* Booking Call to Action Band */}
      <div className="border-b border-cream/10 bg-warm-black-soft">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Plan Your Visit
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-cream sm:text-3xl">
              Book your appointment at Hair Chemistry
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-gold-hover"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>Book Now</span>
            </Link>
            <a
              href={phoneHref}
              className="inline-flex items-center gap-2 rounded-lg border border-cream/25 px-5 py-3 text-sm font-semibold text-cream transition-colors hover:border-gold/60 hover:bg-cream/8"
            >
              <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
              <span>Call {phoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Structured Footer Columns */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandMark variant="light" showSubtitle />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">
              {SALON_INFO.fullName} — precision haircuts, hair design,
              smoothing, straightening, and occasion hairstyling near Benz
              Circle, Vijayawada.
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-base font-semibold text-gold">
              Pages
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream/80 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-semibold text-gold">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categoryLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-cream/80 transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-base font-semibold text-gold">
              Visit &amp; Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-cream/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <div>
                  <p className="leading-relaxed">{SALON_INFO.address}</p>
                  <a
                    href={buildDirectionsUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs font-semibold text-gold underline underline-offset-4 hover:text-gold-hover"
                  >
                    Get Directions
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                <a href={phoneHref} className="hover:text-gold">
                  {phoneDisplay}
                </a>
              </li>
              {hours.trim() !== "" && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                  <span>{hours}</span>
                </li>
              )}
              {instagramEnabled && cleanInstagram !== "" && (
                <li className="flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <a
                    href={`https://instagram.com/${cleanInstagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold"
                  >
                    @{cleanInstagram}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-cream/15 pt-6 text-xs text-cream/70 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {SALON_INFO.fullName}. All rights
            reserved.
          </p>
          <p>Benz Circle, Vijayawada · By {SALON_INFO.ownerBrand}</p>
        </div>
      </div>
    </footer>
  );
}
