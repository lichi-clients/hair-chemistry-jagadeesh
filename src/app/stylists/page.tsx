import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Users } from "lucide-react";
import { getPublicSiteData } from "@/lib/public-data";
import { SALON_INFO } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Stylists",
  description: `Meet the stylists at ${SALON_INFO.fullName}, Benz Circle, Vijayawada.`,
};

export default async function StylistsPage() {
  const { stylists } = await getPublicSiteData();

  return (
    <div>
      <section className="bg-warm-black py-12 text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Our Team
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cream sm:text-4xl">
            Stylists
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Team profiles managed by {SALON_INFO.fullName}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {stylists.length === 0 ? (
          <div className="rounded-3xl border border-beige-border bg-beige/65 p-8 text-center shadow-xs sm:p-12">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-warm-black text-gold">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
              Stylist profiles coming soon
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
              You can still request an appointment and choose &ldquo;Any
              available stylist&rdquo; when booking.
            </p>
            <div className="mt-6">
              <Link
                href="/book"
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink hover:bg-gold-hover"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>Book Appointment</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stylists.map((stylist) => (
              <article
                key={stylist.id}
                className="overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs"
              >
                {stylist.photoUrl && (
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-beige">
                    <Image
                      src={stylist.photoUrl}
                      alt={stylist.name}
                      fill
                      unoptimized={stylist.photoUrl.startsWith("/uploads/")}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-top"
                    />
                  </div>
                )}
                <div className="p-5">
                  <h2 className="font-display text-xl font-semibold text-ink">
                    {stylist.name}
                  </h2>
                  {stylist.role && (
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-deep-gold">
                      {stylist.role}
                    </p>
                  )}
                  {stylist.specialty && (
                    <p className="mt-2 text-xs font-semibold text-ink">
                      Specialty: {stylist.specialty}
                    </p>
                  )}
                  {stylist.bio && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {stylist.bio}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
