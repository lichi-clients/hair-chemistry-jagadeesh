"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, MessageCircle } from "lucide-react";
import type { ServiceCategory, ServiceItem } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/constants";
import { getMediaObjectClass } from "@/lib/image-fit";

interface ServicesClientProps {
  services: ServiceItem[];
  whatsappNumber: string;
  initialCategory?: string;
}

const CATEGORIES: Array<"All" | ServiceCategory> = [
  "All",
  "Men",
  "Women",
  "Occasion",
  "Care",
];

export function ServicesClient({
  services,
  whatsappNumber,
  initialCategory = "All",
}: ServicesClientProps) {
  const validInitial = CATEGORIES.includes(initialCategory as "All" | ServiceCategory)
    ? (initialCategory as "All" | ServiceCategory)
    : "All";
  const [selectedCategory, setSelectedCategory] =
    useState<"All" | ServiceCategory>(validInitial);

  const filtered =
    selectedCategory === "All"
      ? services
      : services.filter((s) => s.category === selectedCategory);

  return (
    <div>
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Filter services by category"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-black ${
                active
                  ? "bg-warm-black text-gold shadow-xs"
                  : "border border-beige-border bg-beige/70 text-ink hover:bg-beige"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-beige-border bg-beige/60 p-8 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            No services in this category right now
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Contact us on WhatsApp and we&apos;ll be happy to help.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((service) => (
            <article
              key={service.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige">
                <Image
                  src={service.imageUrl}
                  alt={service.imageAlt}
                  fill
                  unoptimized={service.imageUrl.startsWith("/uploads/")}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={getMediaObjectClass(service.imageUrl)}
                />
                <span className="absolute left-3 top-3 rounded-full border border-gold/30 bg-warm-black/85 px-3 py-1 text-xs font-semibold text-gold">
                  {service.category}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    {service.name}
                  </h2>
                  <span className="shrink-0 rounded-md border border-beige-border bg-beige px-2.5 py-1 text-xs font-bold text-ink">
                    {service.priceLabel || "Ask for price"}
                  </span>
                </div>

                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-muted">
                  {service.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-beige-border pt-4">
                  <Link
                    href={`/book?service=${encodeURIComponent(service.slug)}`}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gold px-3 py-2.5 text-xs font-bold text-ink transition-colors hover:bg-gold-hover sm:text-sm"
                  >
                    <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Book Now</span>
                  </Link>
                  <a
                    href={buildWhatsAppUrl(
                      `Hi Hair Chemistry, I would like a WhatsApp quote for ${service.name}.`,
                      whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-beige-border bg-beige/60 px-3 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-beige sm:text-sm"
                  >
                    <MessageCircle
                      className="h-4 w-4 shrink-0 text-deep-gold"
                      aria-hidden="true"
                    />
                    <span>WhatsApp Quote</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
