"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, MessageCircle, Phone } from "lucide-react";
import type { BookingItem, BookingStatus } from "@/lib/types";
import { buildWhatsAppUrl } from "@/lib/constants";
import {
  deleteBookingAction,
  updateBookingStatusAction,
} from "@/app/admin/actions";
import { FeedbackBanner } from "./FeedbackBanner";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

interface BookingsManagerProps {
  initialBookings: BookingItem[];
  initialStatus?: string;
  initialDate?: string;
}

const STATUSES: BookingStatus[] = ["new", "confirmed", "completed", "cancelled"];

const STATUS_STYLE: Record<BookingStatus, string> = {
  new: "bg-gold/25 text-ink border-gold/60",
  confirmed: "bg-beige text-ink border-beige-border",
  completed: "bg-warm-black text-gold border-warm-black",
  cancelled: "bg-red-50 text-red-800 border-red-200",
};

export function BookingsManager({
  initialBookings,
  initialStatus = "all",
  initialDate = "",
}: BookingsManagerProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState(initialBookings);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [dateFilter, setDateFilter] = useState(initialDate);
  const [feedback, setFeedback] = useState<{
    success?: string;
    error?: string;
  }>({});
  const [isPending, startTransition] = useTransition();

  const filtered = bookings.filter((b) => {
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    if (dateFilter && b.date !== dateFilter) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        b.customerName.toLowerCase().includes(q) ||
        b.phone.includes(q) ||
        b.referenceCode.toLowerCase().includes(q) ||
        b.serviceName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleStatusChange = (id: string, nextStatus: BookingStatus) => {
    setFeedback({});
    startTransition(async () => {
      const res = await updateBookingStatusAction(id, nextStatus);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: nextStatus } : b))
      );
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setFeedback({});
    startTransition(async () => {
      const res = await deleteBookingAction(id);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setBookings((prev) => prev.filter((b) => b.id !== id));
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <FeedbackBanner success={feedback.success} error={feedback.error} />

      <div className="grid gap-3 rounded-2xl border border-beige-border bg-cream-card p-4 shadow-xs sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, phone, ref ID, service..."
            aria-label="Search bookings"
            className="w-full rounded-lg border border-beige-border bg-cream py-2 pl-9 pr-3 text-sm text-ink focus:border-warm-black focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className="w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink focus:border-warm-black focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink focus:border-warm-black focus:outline-none"
          >
            <option value="all">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-1">
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setDateFilter("");
              setStatusFilter("all");
            }}
            className="w-full rounded-lg border border-beige-border px-2 py-2 text-xs font-semibold text-deep-gold hover:bg-beige"
          >
            Reset
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-beige-border bg-cream-card p-8 text-center text-sm text-ink-muted">
          No booking requests match your filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => (
            <article
              key={b.id}
              className="rounded-2xl border border-beige-border bg-cream-card p-5 shadow-xs"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-deep-gold">
                      {b.referenceCode}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_STYLE[b.status]
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {b.customerName} · {b.phone}
                  </h2>
                  <p className="text-sm text-ink-muted">
                    <strong className="text-ink">{b.serviceName}</strong> ·{" "}
                    {b.stylistName}
                  </p>
                  <p className="text-sm font-semibold text-deep-gold">
                    {b.date} at {b.timeSlot}
                  </p>
                  {b.notes && (
                    <p className="mt-1 rounded-lg bg-beige/60 px-3 py-2 text-xs text-ink-muted">
                      Notes: {b.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2.5 sm:items-end">
                  <div className="flex flex-wrap items-center gap-2">
                    <label htmlFor={`status-${b.id}`} className="sr-only">
                      Status for {b.customerName}
                    </label>
                    <select
                      id={`status-${b.id}`}
                      disabled={isPending}
                      value={b.status}
                      onChange={(e) =>
                        handleStatusChange(
                          b.id,
                          e.target.value as BookingStatus
                        )
                      }
                      className="rounded-lg border border-beige-border bg-cream px-3 py-1.5 text-xs font-semibold text-ink"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </select>

                    <a
                      href={buildWhatsAppUrl(
                        `Hi ${b.customerName}, regarding your appointment request (${b.referenceCode}) at Hair Chemistry – Unisex Family Salon for ${b.serviceName} on ${b.date} at ${b.timeSlot}:`,
                        `91${b.phone}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-bold text-ink hover:bg-gold-hover"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>

                    <a
                      href={`tel:+91${b.phone}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-beige-border bg-beige/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
                    >
                      <Phone className="h-3.5 w-3.5 text-deep-gold" aria-hidden="true" />
                      <span>Call</span>
                    </a>

                    <ConfirmDeleteButton
                      itemLabel={b.referenceCode}
                      disabled={isPending}
                      onConfirm={() => handleDelete(b.id)}
                    />
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
