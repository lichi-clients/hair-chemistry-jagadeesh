import Link from "next/link";
import { ArrowLeft, Calendar, Phone } from "lucide-react";
import { HexagonMotif } from "@/components/BrandMark";
import { SALON_INFO } from "@/lib/constants";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-beige-border bg-beige text-warm-black">
        <HexagonMotif className="h-8 w-8" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-deep-gold">
        Page Not Found (404)
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted sm:text-base">
        The link you followed may have moved. You can return to the{" "}
        {SALON_INFO.fullName} homepage or request an appointment directly.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-cream-card px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-beige"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
        <Link
          href="/book"
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-gold-hover"
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>Book Appointment</span>
        </Link>
        <a
          href={SALON_INFO.phoneHref}
          className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-beige/60 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-beige"
        >
          <Phone className="h-4 w-4 text-deep-gold" aria-hidden="true" />
          <span>Call Salon</span>
        </a>
      </div>
    </section>
  );
}
