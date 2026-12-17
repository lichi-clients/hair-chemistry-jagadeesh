import type { Metadata } from "next";
import { GalleryClient } from "@/components/GalleryClient";
import { getPublicSiteData } from "@/lib/public-data";
import { SALON_INFO } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Gallery",
  description: `Real haircut, line art, curls, smoothing, bridal hairstyling photos and video reels from ${SALON_INFO.fullName}.`,
};

export default async function GalleryPage() {
  const { gallery } = await getPublicSiteData();

  return (
    <div>
      <section className="bg-warm-black py-12 text-cream">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Real Salon Work
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cream sm:text-4xl">
            Photo &amp; Video Gallery
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream/85 sm:text-base">
            Filter by category or watch our short salon reels. Tap any photo or
            video to view it larger.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <GalleryClient items={gallery} />
      </section>
    </div>
  );
}
