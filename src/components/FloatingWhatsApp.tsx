"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { SALON_INFO, buildWhatsAppUrl } from "@/lib/constants";

interface FloatingWhatsAppProps {
  whatsappNumber?: string;
}

export function FloatingWhatsApp({
  whatsappNumber = SALON_INFO.whatsappNumber,
}: FloatingWhatsAppProps) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <a
      href={buildWhatsAppUrl(
        "Hi Hair Chemistry, I would like to book an appointment or ask a question.",
        whatsappNumber
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Hair Chemistry on WhatsApp"
      className="fixed bottom-6 right-6 z-40 hidden items-center gap-2 rounded-full border border-warm-black/15 bg-gold px-4 py-3 text-sm font-bold text-ink shadow-lg transition-transform duration-200 hover:-translate-y-0.5 hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-black md:inline-flex"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span>WhatsApp Us</span>
    </a>
  );
}
