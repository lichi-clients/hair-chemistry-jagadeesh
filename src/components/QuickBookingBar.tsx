"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, ArrowRight } from "lucide-react";
import type { ServiceItem } from "@/lib/types";
import { getKolkataDateString } from "@/lib/date";

interface QuickBookingBarProps {
  services: ServiceItem[];
}

export function QuickBookingBar({ services }: QuickBookingBarProps) {
  const router = useRouter();
  const today = getKolkataDateString();
  const [serviceSlug, setServiceSlug] = useState(services[0]?.slug ?? "");
  const [date, setDate] = useState(today);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (serviceSlug) params.set("service", serviceSlug);
    if (date) params.set("date", date);
    router.push(`/book?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-gold/30 bg-warm-black-soft/95 p-4 text-cream shadow-lg sm:p-5"
      aria-label="Quick appointment request"
    >
      <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-5">
          <label
            htmlFor="quick-service"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold"
          >
            Select Service
          </label>
          <select
            id="quick-service"
            value={serviceSlug}
            onChange={(e) => setServiceSlug(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-cream/20 bg-warm-black px-3 py-2.5 text-sm font-medium text-cream focus:border-gold focus:outline-none"
          >
            {services.map((service) => (
              <option key={service.id} value={service.slug}>
                {service.name} ({service.category})
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4">
          <label
            htmlFor="quick-date"
            className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-gold"
          >
            Preferred Date
          </label>
          <input
            id="quick-date"
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-cream/20 bg-warm-black px-3 py-2.5 text-sm font-medium text-cream focus:border-gold focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
          >
            <Calendar className="h-4 w-4" aria-hidden="true" />
            <span>Book Now</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </form>
  );
}
