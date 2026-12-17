import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Calendar, Sparkles } from "lucide-react";
import { getPublicSiteData } from "@/lib/public-data";
import { SALON_INFO, buildWhatsAppUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Offers",
  description: `Current salon offers and packages at ${SALON_INFO.fullName}, Benz Circle, Vijayawada.`,
};

interface DisplayOffer {
  id: string;
  title: string;
  description: string;
  badge: string;
  priceLabel: string;
  validUntil?: string;
}

const DEFAULT_PACKAGES: DisplayOffer[] = [
  {
    id: "default-hair-care-shine",
    title: "Hair Care & Shine Combo",
    description:
      "Precision haircut paired with nourishing hair spa and smoothing care.",
    badge: "Popular Combo",
    priceLabel: "Ask for Today's Rate",
  },
  {
    id: "default-glow-grooming",
    title: "Glow & Grooming Package",
    description:
      "Refreshing cleanup or facial with blow-dry, cut, or crisp beard styling.",
    badge: "Weekend Special",
    priceLabel: "Ask for Today's Rate",
  },
  {
    id: "default-bridal-family",
    title: "Bridal & Family Makeover",
    description:
      "Custom styling and grooming packages for weddings, events, or family visits.",
    badge: "Custom Group",
    priceLabel: "Ask for Today's Rate",
  },
];

export default async function OffersPage() {
  const { offers, settings } = await getPublicSiteData();

  const isUsingDefaults = offers.length === 0;
  const displayOffers: DisplayOffer[] = isUsingDefaults
    ? DEFAULT_PACKAGES
    : offers.map((o) => ({
        id: o.id,
        title: o.title,
        description: o.description,
        badge: o.validUntil ? `Until ${o.validUntil}` : "Salon Offer",
        priceLabel: o.priceLabel || "Ask for Today's Rate",
        validUntil: o.validUntil,
      }));

  return (
    <div>
      {/* Compact hero header so offer cards sit higher on screen */}
      <section className="bg-warm-black py-7 text-cream sm:py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Packages &amp; Seasonal Care
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-cream sm:text-4xl">
            Salon Offers
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Curated combo packages and seasonal deals at {SALON_INFO.fullName}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {displayOffers.map((offer) => (
            <article
              key={offer.id}
              className="flex h-full flex-col rounded-2xl border border-beige-border bg-cream-card p-6 shadow-xs transition-shadow hover:border-gold hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-warm-black px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gold">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>{offer.badge}</span>
                </span>
                <span className="text-xs font-bold text-deep-gold">
                  {offer.priceLabel}
                </span>
              </div>

              <h2 className="mt-4 font-display text-xl font-semibold text-ink">
                {offer.title}
              </h2>

              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted">
                {offer.description}
              </p>

              <div className="mt-6 flex flex-col gap-2.5 border-t border-beige-border pt-4">
                <a
                  href={buildWhatsAppUrl(
                    `Hi ${SALON_INFO.fullName}, I would like to ask for today's rate on the "${offer.title}" package.`,
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-gold-hover"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Inquire on WhatsApp</span>
                </a>
                <Link
                  href="/book"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-beige-border bg-beige/65 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-beige"
                >
                  <Calendar
                    className="h-4 w-4 shrink-0 text-deep-gold"
                    aria-hidden="true"
                  />
                  <span>Book Appointment</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 rounded-2xl border border-beige-border bg-beige/60 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
            {isUsingDefaults
              ? "Package availability and combo pricing vary by hair length and service selection. Message us for today's exact rate."
              : "Offer availability and combo pricing may vary by hair length and service selection."}
          </p>
          <Link
            href="/services"
            className="shrink-0 text-xs font-semibold text-deep-gold hover:underline sm:text-sm"
          >
            View All Individual Services →
          </Link>
        </div>
      </section>
    </div>
  );
}
