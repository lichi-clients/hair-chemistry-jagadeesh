"use client";

import Link from "next/link";
import { RefreshCw, Phone } from "lucide-react";
import { SALON_INFO } from "@/lib/constants";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-deep-gold">
        Something went wrong
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">
        Unable to load this view
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        Please try reloading the page, or reach {SALON_INFO.fullName} directly
        by phone.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </button>
        <a
          href={SALON_INFO.phoneHref}
          className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-beige/60 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige"
        >
          <Phone className="h-4 w-4 text-deep-gold" aria-hidden="true" />
          <span>Call {SALON_INFO.phoneDisplay}</span>
        </a>
        <Link
          href="/"
          className="inline-flex items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-deep-gold hover:underline"
        >
          Go Home
        </Link>
      </div>
    </section>
  );
}
