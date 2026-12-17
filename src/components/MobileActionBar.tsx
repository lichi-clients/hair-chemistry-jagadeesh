"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Phone, MessageCircle, Calendar } from "lucide-react";
import { SALON_INFO, buildWhatsAppUrl } from "@/lib/constants";

interface MobileActionBarProps {
  phoneHref?: string;
  whatsappNumber?: string;
}

export function MobileActionBar({
  phoneHref = SALON_INFO.phoneHref,
  whatsappNumber = SALON_INFO.whatsappNumber,
}: MobileActionBarProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/25 bg-warm-black/95 px-3 py-2 text-cream shadow-lg backdrop-blur-md md:hidden"
      role="region"
      aria-label="Quick contact and booking actions"
    >
      <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
        <a
          href={phoneHref}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cream/20 bg-cream/8 px-3 py-2.5 text-xs font-semibold text-cream transition-colors active:bg-cream/15"
        >
          <Phone className="h-4 w-4 text-gold" aria-hidden="true" />
          <span>Call</span>
        </a>
        <a
          href={buildWhatsAppUrl(
            "Hi Hair Chemistry, I would like to ask about an appointment.",
            whatsappNumber
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-cream/20 bg-cream/8 px-3 py-2.5 text-xs font-semibold text-cream transition-colors active:bg-cream/15"
        >
          <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <Link
          href="/book"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gold px-3 py-2.5 text-xs font-bold text-ink transition-colors hover:bg-gold-hover"
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Book</span>
        </Link>
      </div>
    </div>
  );
}
