import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, MessageCircle } from "lucide-react";
import { getPublicSiteData } from "@/lib/public-data";
import { SALON_INFO, buildWhatsAppUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${SALON_INFO.fullName} near Benz Circle, Vijayawada.`,
};

export default async function AboutPage() {
  const { settings } = await getPublicSiteData();

  return (
    <div>
      <section className="bg-warm-black py-12 text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
              Our Story
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-cream sm:text-4xl">
              {SALON_INFO.fullName}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-cream/85">
              A calm, neighborhood unisex family salon on Polyclinic Road near
              Benz Circle, Vijayawada—focused on clean cuts, careful hair
              treatments, and attentive styling for men, women, and families.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-3xl border border-beige-border bg-cream-card shadow-sm">
              <Image
                src="/media/photos/about-salon-collage.webp"
                alt="In-salon haircut session with Hair Chemistry wall signage"
                fill
                sizes="(max-width: 768px) 92vw, 512px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
              Practical craft for everyday &amp; occasion hair
            </h2>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Whether you are dropping in for a sharp fade and beard trim,
              booking a permanent smoothing or straightening session, or getting
              floral braids and bridal hairstyling ready for a family event, we
              focus on clean technique and clear consultation before every
              service.
            </p>
            <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
              Visit us at {SALON_INFO.address} or reach out ahead on WhatsApp to
              check slot availability.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink hover:bg-gold-hover"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
              <a
                href={buildWhatsAppUrl(
                  "Hi Hair Chemistry, I would like to visit the salon.",
                  settings.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-cream-card px-5 py-3 text-sm font-semibold text-ink hover:bg-beige"
              >
                <MessageCircle
                  className="h-4 w-4 text-deep-gold"
                  aria-hidden="true"
                />
                <span>WhatsApp Us</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-beige/60 px-4 py-3 text-sm font-semibold text-ink hover:bg-beige"
              >
                <MapPin className="h-4 w-4 text-deep-gold" aria-hidden="true" />
                <span>Location &amp; Map</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs">
            <div className="relative aspect-square w-full">
              <Image
                src="/media/photos/womens-hair-styling.webp"
                alt="Stylist working on women's hair styling in the salon"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover object-top"
              />
            </div>
            <div className="p-4">
              <p className="font-display text-base font-semibold text-ink">
                Women&apos;s Hair Styling &amp; Treatments
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs">
            <div className="relative aspect-square w-full">
              <Image
                src="/media/photos/occasion-jasmine-braid.webp"
                alt="Occasion jasmine braid styling done by Hair Chemistry"
                fill
                sizes="(max-width: 640px) 100vw, 50vw"
                className="object-cover object-top"
              />
            </div>
            <div className="p-4">
              <p className="font-display text-base font-semibold text-ink">
                Bridal &amp; Family Occasion Looks
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
