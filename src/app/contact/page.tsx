import type { Metadata } from "next";
import { MapPin, Phone, MessageCircle, Navigation, Clock } from "lucide-react";
import { getPublicSiteData } from "@/lib/public-data";
import {
  SALON_INFO,
  buildDirectionsUrl,
  buildMapEmbedUrl,
  buildWhatsAppUrl,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact",
  description: `Address, phone, WhatsApp, and Google Map directions for ${SALON_INFO.fullName} near Benz Circle, Vijayawada.`,
};

export default async function ContactPage() {
  const { settings } = await getPublicSiteData();
  const phoneHref = `tel:+${settings.whatsappNumber.replace(/\D/g, "")}`;

  return (
    <div>
      <section className="bg-warm-black py-12 text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Get in Touch
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cream sm:text-4xl">
            Contact &amp; Directions
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Call, send a WhatsApp message, or open directions to visit us near
            Benz Circle, Vijayawada.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-beige-border bg-cream-card p-6 shadow-xs">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-1 h-5 w-5 shrink-0 text-deep-gold"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Salon Address
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {SALON_INFO.address}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-3 border-t border-beige-border pt-5">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-deep-gold"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    Phone &amp; WhatsApp
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    <a
                      href={phoneHref}
                      className="font-semibold text-deep-gold hover:underline"
                    >
                      {settings.phoneDisplay}
                    </a>
                  </p>
                </div>
              </div>

              {settings.hours.trim() !== "" && (
                <div className="mt-5 flex items-start gap-3 border-t border-beige-border pt-5">
                  <Clock
                    className="mt-0.5 h-5 w-5 shrink-0 text-deep-gold"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="font-display text-lg font-semibold text-ink">
                      Opening Hours
                    </h2>
                    <p className="mt-1 text-sm text-ink-muted">
                      {settings.hours}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={phoneHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    "Hi Hair Chemistry, I would like to ask about visiting the salon.",
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-beige/60 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige"
                >
                  <MessageCircle
                    className="h-4 w-4 text-deep-gold"
                    aria-hidden="true"
                  />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={buildDirectionsUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-cream px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige"
                >
                  <Navigation
                    className="h-4 w-4 text-deep-gold"
                    aria-hidden="true"
                  />
                  <span>Directions</span>
                </a>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-beige-border bg-warm-black lg:col-span-7">
            <iframe
              title="Hair Chemistry – Unisex Family Salon Map"
              src={buildMapEmbedUrl()}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-96 w-full border-0 lg:h-full lg:min-h-[420px]"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
