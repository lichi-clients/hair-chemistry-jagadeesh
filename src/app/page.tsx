import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  MessageCircle,
  MapPin,
  Phone,
  ArrowRight,
  Navigation,
  Star,
  Tag,
} from "lucide-react";
import { HexagonMotif } from "@/components/BrandMark";
import { QuickBookingBar } from "@/components/QuickBookingBar";
import { VideoReelCard } from "@/components/VideoReelCard";
import {
  SALON_INFO,
  buildDirectionsUrl,
  buildMapEmbedUrl,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { getPublicSiteData } from "@/lib/public-data";
import { getMediaObjectClass } from "@/lib/image-fit";
import type { ServiceCategory } from "@/lib/types";

const CATEGORY_CARDS: Array<{
  category: ServiceCategory;
  summary: string;
  imageUrl: string;
  imageAlt: string;
}> = [
  {
    category: "Men",
    summary: "Tailored haircuts, beard shaping, and geometric line art.",
    imageUrl: "/media/photos/mens-haircut-styling.webp",
    imageAlt: "Men's haircut and styling at Hair Chemistry",
  },
  {
    category: "Women",
    summary: "Defined curls, blowouts, permanent smoothing, and straightening.",
    imageUrl: "/media/photos/womens-long-curls.webp",
    imageAlt: "Women's long spiral curls styled at Hair Chemistry",
  },
  {
    category: "Occasion",
    summary: "Bridal veils, traditional floral braids, and event looks.",
    imageUrl: "/media/photos/bridal-veil-styling.webp",
    imageAlt: "Bridal hairstyling with veil at Hair Chemistry",
  },
  {
    category: "Care",
    summary: "Refreshing scalp wash and everyday conditioning care.",
    imageUrl: "/media/posters/grooming-hairwash-poster.webp",
    imageAlt: "Salon hair wash and grooming care at Hair Chemistry",
  },
];

const LOOKBOOK_CAPTIONS: Array<{
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: string;
  aspect: "portrait" | "square";
}> = [
  {
    id: "look-smoothing",
    src: "/media/photos/smoothing-before-after.webp",
    alt: "Before and after permanent smoothing result on the same client",
    caption: "Permanent Smoothing · Before & After",
    category: "Women",
    aspect: "square",
  },
  {
    id: "look-design",
    src: "/media/photos/mens-hair-design.webp",
    alt: "Clean geometric V line art hair design",
    caption: "Geometric Hair Design / Line Art",
    category: "Men",
    aspect: "portrait",
  },
  {
    id: "look-styling",
    src: "/media/photos/womens-hair-styling.webp",
    alt: "Stylist finishing a soft layered blowout",
    caption: "Soft Layered Blowout",
    category: "Women",
    aspect: "square",
  },
  {
    id: "look-jasmine",
    src: "/media/photos/occasion-jasmine-braid.webp",
    alt: "Bridal braided hairstyle with jasmine flowers",
    caption: "Traditional Jasmine Braid",
    category: "Bridal & Occasion",
    aspect: "square",
  },
];

export default async function HomePage() {
  const { services, offers, gallery, reviews, settings } =
    await getPublicSiteData();

  const popularServices = services.filter((s) => s.isPopular).slice(0, 4);
  const featuredOffer = offers[0] ?? null;
  const homeVideos = gallery
    .filter((item) => item.mediaType === "video" && item.featuredHome)
    .slice(0, 4);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const phoneHref = `tel:+${settings.whatsappNumber.replace(/\D/g, "")}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: SALON_INFO.fullName,
    url: siteUrl,
    telephone: settings.phoneDisplay,
    address: {
      "@type": "PostalAddress",
      streetAddress:
        "59-8-13, Polyclinic Rd, Gayatri Nagar, Kala Nagar, Krishna Nagar, Benz Circle",
      addressLocality: "Vijayawada",
      addressRegion: "Andhra Pradesh",
      postalCode: "520008",
      addressCountry: "IN",
    },
    image: `${siteUrl}/media/photos/hero-mens-styling.webp`,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Hero: location line, large serif headline, short text, "Explore Services" & "WhatsApp Us", quick booking card, 1 large + 2 small photos */}
      <section className="relative overflow-hidden bg-warm-black text-cream">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="animate-fade-up lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-warm-black-soft px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                <HexagonMotif className="h-4 w-4 text-cream" />
                <span>Polyclinic Rd · Benz Circle, Vijayawada</span>
              </div>

              <h1 className="mt-5 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-cream sm:text-5xl">
                {settings.heroTitle}
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">
                {settings.heroSubtitle}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-gold-hover"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    "Hi Hair Chemistry, I would like to book an appointment.",
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-cream/25 bg-warm-black-soft px-5 py-3 text-sm font-semibold text-cream transition-colors hover:border-gold/60 hover:bg-cream/10"
                >
                  <MessageCircle
                    className="h-4 w-4 text-gold"
                    aria-hidden="true"
                  />
                  <span>WhatsApp Us</span>
                </a>
              </div>

              <div className="mt-7">
                <QuickBookingBar services={services} />
              </div>
            </div>

            {/* 1 large + 2 small editorial photo grid */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 items-stretch gap-3 sm:gap-4">
                <div className="relative col-span-7 aspect-[3/4] overflow-hidden rounded-2xl border border-gold/25 bg-warm-black-soft shadow-xl">
                  <Image
                    src="/media/photos/hero-mens-styling.webp"
                    alt="Stylist finishing a men's haircut beside the window at Hair Chemistry"
                    fill
                    priority
                    sizes="(max-width: 768px) 55vw, 360px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="col-span-5 flex flex-col justify-between gap-3 sm:gap-4">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-gold/25 bg-warm-black-soft shadow-lg">
                    <Image
                      src="/media/photos/womens-long-curls.webp"
                      alt="Long glossy curls styled at Hair Chemistry"
                      fill
                      priority
                      sizes="(max-width: 768px) 38vw, 240px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gold/25 bg-warm-black-soft shadow-lg">
                    <Image
                      src="/media/photos/bridal-floral-styling.webp"
                      alt="Bridal floral hairstyling at Hair Chemistry"
                      fill
                      priority
                      sizes="(max-width: 768px) 38vw, 240px"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Service category cards with photos */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
              Men · Women · Families
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Service Categories
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-deep-gold hover:underline"
          >
            <span>Explore all services</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORY_CARDS.map((card) => (
            <Link
              key={card.category}
              href={`/services?category=${encodeURIComponent(card.category)}`}
              className="group overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-md"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige">
                <Image
                  src={card.imageUrl}
                  alt={card.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={`${getMediaObjectClass(card.imageUrl)} transition-transform duration-300 group-hover:scale-[1.03]`}
                />
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl font-semibold text-ink group-hover:text-deep-gold">
                  {card.category}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                  {card.summary}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Popular services cards with "Book Now" and "WhatsApp Quote" */}
      <section className="border-y border-beige-border bg-beige py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
                Salon Menu
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                Popular Services
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-deep-gold hover:underline"
            >
              <span>View full menu</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularServices.map((service) => (
              <article
                key={service.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige">
                  <Image
                    src={service.imageUrl}
                    alt={service.imageAlt}
                    fill
                    unoptimized={service.imageUrl.startsWith("/uploads/")}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className={getMediaObjectClass(service.imageUrl)}
                  />
                  <span className="absolute left-3 top-3 rounded-full border border-gold/30 bg-warm-black/85 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                    {service.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-ink">
                      {service.name}
                    </h3>
                    <span className="shrink-0 rounded bg-beige px-2 py-0.5 text-[11px] font-bold text-ink">
                      {service.priceLabel || "Ask for price"}
                    </span>
                  </div>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {service.description}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-beige-border pt-3">
                    <Link
                      href={`/book?service=${encodeURIComponent(service.slug)}`}
                      className="inline-flex items-center justify-center rounded-lg bg-gold px-2.5 py-2 text-xs font-bold text-ink transition-colors hover:bg-gold-hover"
                    >
                      Book Now
                    </Link>
                    <a
                      href={buildWhatsAppUrl(
                        `Hi Hair Chemistry, I would like a WhatsApp quote for ${service.name}.`,
                        settings.whatsappNumber
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-lg border border-beige-border bg-beige/70 px-2.5 py-2 text-xs font-semibold text-ink transition-colors hover:bg-beige"
                    >
                      WhatsApp Quote
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Welcome / about block with a photo */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 rounded-3xl border border-beige-border bg-cream-card p-6 shadow-xs lg:grid-cols-12 lg:p-10">
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-2xl border border-beige-border bg-beige">
              <Image
                src="/media/photos/about-salon-collage.webp"
                alt="In-salon haircut collage inside Hair Chemistry Unisex Family Salon"
                fill
                sizes="(max-width: 768px) 92vw, 448px"
                className="object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
              Welcome
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
              {SALON_INFO.fullName}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              {settings.aboutTeaser}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover"
              >
                <span>Our Story</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-beige/70 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-beige"
              >
                <Calendar className="h-4 w-4 text-deep-gold" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured offer (hide if admin has none) */}
      {featuredOffer && (
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl border border-gold/40 bg-warm-black p-6 text-cream shadow-md sm:p-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-warm-black-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gold">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Featured Offer</span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-semibold text-cream sm:text-3xl">
                  {featuredOffer.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-cream/85 sm:text-base">
                  {featuredOffer.description}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-gold">
                  <span className="rounded bg-cream/10 px-2.5 py-1">
                    {featuredOffer.priceLabel || "Ask for price"}
                  </span>
                  {featuredOffer.validUntil && (
                    <span>Valid until {featuredOffer.validUntil}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink hover:bg-gold-hover"
                >
                  <span>Book Now</span>
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    `Hi Hair Chemistry, I would like to ask about the "${featuredOffer.title}" offer.`,
                    settings.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-cream/25 px-5 py-3 text-sm font-semibold text-cream hover:bg-cream/10"
                >
                  <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span>WhatsApp Quote</span>
                </a>
                <Link
                  href="/offers"
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-gold hover:underline"
                >
                  <span>All Offers</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. Video reels */}
      {homeVideos.length > 0 && (
        <section className="border-y border-beige-border bg-beige py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
                  In Motion
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                  Video Reels
                </h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-deep-gold hover:underline"
              >
                <span>View all reels</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {homeVideos.map((video) => (
                <VideoReelCard
                  key={video.id}
                  title={video.title}
                  category={video.category}
                  videoUrl={video.mediaUrl}
                  posterUrl={video.posterUrl}
                  alt={video.alt}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Gallery lookbook with captions */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
              Lookbook
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Gallery Highlights
            </h2>
          </div>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-deep-gold hover:underline"
          >
            <span>Open full gallery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {LOOKBOOK_CAPTIONS.map((item) => (
            <Link
              key={item.id}
              href="/gallery"
              className="group overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={`${getMediaObjectClass(item.src)} transition-transform duration-300 group-hover:scale-[1.03]`}
                />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-deep-gold">
                  {item.category}
                </p>
                <h3 className="mt-0.5 font-display text-base font-semibold text-ink">
                  {item.caption}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Reviews (hide if none) */}
      {reviews.length > 0 && (
        <section className="border-y border-beige-border bg-beige py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
              Client Feedback
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              What Guests Say
            </h2>
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-2xl border border-beige-border bg-cream-card p-5 shadow-xs"
                >
                  <div className="flex items-center gap-1 text-gold">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                  <p className="mt-4 text-xs font-semibold text-ink-muted">
                    {review.authorName}
                    {review.serviceName ? ` · ${review.serviceName}` : ""}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Visit us: address, phone, directions, map */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl border border-beige-border bg-beige/65 p-6 lg:grid-cols-12 lg:p-8">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
              Visit Us
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
              Benz Circle, Vijayawada
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              {SALON_INFO.address}
            </p>
            {settings.hours.trim() !== "" && (
              <p className="mt-2 text-sm font-medium text-ink">
                Hours: {settings.hours}
              </p>
            )}
            <p className="mt-2 text-sm font-semibold text-ink">
              Phone:{" "}
              <a href={phoneHref} className="text-deep-gold hover:underline">
                {settings.phoneDisplay}
              </a>
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={phoneHref}
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Salon</span>
              </a>
              <a
                href={buildDirectionsUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-cream-card px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
              >
                <Navigation
                  className="h-4 w-4 text-deep-gold"
                  aria-hidden="true"
                />
                <span>Get Directions</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  "Hi Hair Chemistry, I am looking for directions to the salon.",
                  settings.whatsappNumber
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-cream-card px-4 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
              >
                <MapPin className="h-4 w-4 text-deep-gold" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-beige-border bg-warm-black lg:col-span-7">
            <iframe
              title="Hair Chemistry – Unisex Family Salon on Google Maps"
              src={buildMapEmbedUrl()}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full border-0 sm:h-96"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
