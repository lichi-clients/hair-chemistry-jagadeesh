"use client";

import { useState, useTransition } from "react";
import { Calendar, MessageCircle, Phone, CheckCircle2, AlertCircle } from "lucide-react";
import type { ServiceItem, StylistItem } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/constants";
import { getKolkataDateString } from "@/lib/date";
import { bookingCreateSchema } from "@/lib/validators";
import { createBookingAction } from "@/app/book/actions";

interface BookingFormClientProps {
  services: ServiceItem[];
  stylists: StylistItem[];
  timeSlots: string[];
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  initialServiceSlug?: string;
  initialDate?: string;
  bookingLocked?: boolean;
}

export function BookingFormClient({
  services,
  stylists,
  timeSlots,
  phoneDisplay,
  phoneHref,
  whatsappNumber,
  initialServiceSlug,
  initialDate,
  bookingLocked = false,
}: BookingFormClientProps) {
  const today = getKolkataDateString();
  const validInitialService = services.some((s) => s.slug === initialServiceSlug)
    ? initialServiceSlug!
    : services[0]?.slug ?? "";
  const validInitialDate =
    initialDate && /^\d{4}-\d{2}-\d{2}$/.test(initialDate) && initialDate >= today
      ? initialDate
      : today;

  const [serviceSlug, setServiceSlug] = useState(validInitialService);
  const [stylistId, setStylistId] = useState("any");
  const [date, setDate] = useState(validInitialDate);
  const [timeSlot, setTimeSlot] = useState(timeSlots[0] ?? "10:00 AM");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [confirmed, setConfirmed] = useState<{
    referenceCode: string;
    serviceName: string;
    stylistName: string;
    date: string;
    timeSlot: string;
    customerName: string;
    phone: string;
    notes: string;
    whatsappMessage: string;
  } | null>(null);

  if (bookingLocked) {
    return (
      <div className="rounded-2xl border border-beige-border bg-cream-card p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-2xl font-semibold text-ink">
          Book via Call or WhatsApp
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Online appointment storage is currently unavailable. Please call or
          message us on WhatsApp and our team will confirm your preferred slot.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={buildWhatsAppUrl(
              "Hi Hair Chemistry – Unisex Family Salon, I would like to book an appointment.",
              whatsappNumber
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink hover:bg-gold-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Book on WhatsApp</span>
          </a>
          <a
            href={phoneHref}
            className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-beige/60 px-5 py-3 text-sm font-semibold text-ink hover:bg-beige"
          >
            <Phone className="h-4 w-4 text-deep-gold" aria-hidden="true" />
            <span>Call {phoneDisplay}</span>
          </a>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanedPhone = phone.replace(/\D/g, "").slice(-10);
    const payload = {
      serviceSlug,
      stylistId,
      date,
      timeSlot,
      customerName,
      phone: cleanedPhone,
      notes,
      honeypot,
    };

    const parsed = bookingCreateSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    if (parsed.data.date < today) {
      setErrors({ date: "Please choose today or a future date." });
      return;
    }

    setErrors({});
    startTransition(async () => {
      const res = await createBookingAction(payload);
      if (!res.ok || !res.booking) {
        setFormError(res.error ?? "Could not save your booking request.");
        if (res.fieldErrors) setErrors(res.fieldErrors);
        return;
      }

      const b = res.booking;
      const msgLines = [
        `Hi Hair Chemistry – Unisex Family Salon,`,
        `I just submitted an appointment request:`,
        `• Ref ID: ${b.referenceCode}`,
        `• Service: ${b.serviceName}`,
        `• Stylist: ${b.stylistName}`,
        `• Preferred Date: ${b.date}`,
        `• Time Slot: ${b.timeSlot}`,
        `• Name: ${b.customerName}`,
        `• Mobile: ${b.phone}`,
        ...(b.notes ? [`• Notes: ${b.notes}`] : []),
      ];

      setConfirmed({
        ...b,
        whatsappMessage: msgLines.join("\n"),
      });
    });
  };

  if (confirmed) {
    return (
      <div className="rounded-2xl border border-beige-border bg-cream-card p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-3 rounded-xl border border-gold/40 bg-beige/70 p-4">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-deep-gold" aria-hidden="true" />
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              Appointment Request Received
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Reference ID:{" "}
              <span className="font-mono font-bold text-ink">
                {confirmed.referenceCode}
              </span>
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              Please note: this is a booking request until confirmed by the
              salon. Send it on WhatsApp below for faster confirmation.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid gap-3 rounded-xl border border-beige-border bg-cream p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Service
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {confirmed.serviceName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Stylist
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {confirmed.stylistName}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Date &amp; Time
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {confirmed.date} · {confirmed.timeSlot}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Guest
            </dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {confirmed.customerName} ({confirmed.phone})
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={buildWhatsAppUrl(confirmed.whatsappMessage, whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-gold-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send Confirmation on WhatsApp</span>
          </a>
          <a
            href={phoneHref}
            className="inline-flex items-center gap-2 rounded-lg border border-beige-border bg-beige/60 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-beige"
          >
            <Phone className="h-4 w-4 text-deep-gold" aria-hidden="true" />
            <span>Call {phoneDisplay}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setConfirmed(null);
              setCustomerName("");
              setPhone("");
              setNotes("");
            }}
            className="inline-flex items-center rounded-lg px-4 py-3 text-sm font-semibold text-deep-gold hover:underline"
          >
            Book Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-beige-border bg-cream-card p-6 shadow-sm sm:p-8"
    >
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="book-website">Company Website</label>
        <input
          id="book-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {formError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="book-service"
            className="block text-sm font-semibold text-ink"
          >
            Service *
          </label>
          <select
            id="book-service"
            value={serviceSlug}
            onChange={(e) => setServiceSlug(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-beige-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-warm-black focus:outline-none"
          >
            {services.map((service) => (
              <option key={service.id} value={service.slug}>
                {service.name} — {service.category} (
                {service.priceLabel || "Ask for price"})
              </option>
            ))}
          </select>
          {errors.serviceSlug && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {errors.serviceSlug}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="book-stylist"
            className="block text-sm font-semibold text-ink"
          >
            Stylist Preference
          </label>
          <select
            id="book-stylist"
            value={stylistId}
            onChange={(e) => setStylistId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-beige-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-warm-black focus:outline-none"
          >
            <option value="any">Any available stylist</option>
            {stylists.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="book-date"
            className="block text-sm font-semibold text-ink"
          >
            Preferred Date *
          </label>
          <input
            id="book-date"
            type="date"
            min={today}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-beige-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-warm-black focus:outline-none"
          />
          {errors.date && (
            <p className="mt-1 text-xs font-medium text-red-700">{errors.date}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <span className="block text-sm font-semibold text-ink">
            Preferred Time Slot *
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {timeSlots.map((slot) => {
              const active = timeSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? "bg-warm-black text-gold"
                      : "border border-beige-border bg-beige/60 text-ink hover:bg-beige"
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
          {errors.timeSlot && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {errors.timeSlot}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="book-name"
            className="block text-sm font-semibold text-ink"
          >
            Your Name *
          </label>
          <input
            id="book-name"
            type="text"
            autoComplete="name"
            placeholder="Full name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-beige-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-warm-black focus:outline-none"
          />
          {errors.customerName && (
            <p className="mt-1 text-xs font-medium text-red-700">
              {errors.customerName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="book-phone"
            className="block text-sm font-semibold text-ink"
          >
            10-Digit Mobile Number *
          </label>
          <input
            id="book-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            maxLength={10}
            placeholder="e.g. 9876543210"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            className="mt-1.5 w-full rounded-lg border border-beige-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-warm-black focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1 text-xs font-medium text-red-700">{errors.phone}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="book-notes"
            className="block text-sm font-semibold text-ink"
          >
            Notes (optional)
          </label>
          <textarea
            id="book-notes"
            rows={3}
            placeholder="Hair length, style preference, or any question for the stylist"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-beige-border bg-cream px-3.5 py-2.5 text-sm text-ink focus:border-warm-black focus:outline-none"
          />
          {errors.notes && (
            <p className="mt-1 text-xs font-medium text-red-700">{errors.notes}</p>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-ink-muted">
        Submissions are treated as appointment requests until confirmed by the
        salon.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-3 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-gold-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-black"
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          <span>{isPending ? "Submitting..." : "Submit Appointment Request"}</span>
        </button>
        <a
          href={phoneHref}
          className="inline-flex items-center gap-2 rounded-lg border border-beige-border px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-beige"
        >
          <Phone className="h-4 w-4 text-deep-gold" aria-hidden="true" />
          <span>Call {phoneDisplay}</span>
        </a>
      </div>
    </form>
  );
}
