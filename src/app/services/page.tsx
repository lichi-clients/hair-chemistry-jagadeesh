import type { Metadata } from "next";
import { ServicesClient } from "@/components/ServicesClient";
import { getPublicSiteData } from "@/lib/public-data";
import { SALON_INFO } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Services",
  description: `Explore haircuts, beard shaping, hair design, curls, permanent smoothing, straightening, bridal hairstyling, and hair wash at ${SALON_INFO.fullName}.`,
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, { services, settings }] = await Promise.all([
    searchParams,
    getPublicSiteData(),
  ]);

  return (
    <div>
      <section className="bg-warm-black py-12 text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Salon Menu
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cream sm:text-4xl">
            Our Services
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Tailored hair care for men, women, and families. Select a service to
            request an appointment or message us on WhatsApp for a quote.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ServicesClient
          services={services}
          whatsappNumber={settings.whatsappNumber}
          initialCategory={category}
        />
      </section>
    </div>
  );
}
