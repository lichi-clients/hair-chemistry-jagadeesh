import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  Sparkles,
  Scissors,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { getDataRepository } from "@/lib/data";
import { getKolkataDateString } from "@/lib/date";
import { buildWhatsAppUrl } from "@/lib/constants";

export default async function AdminDashboardPage() {
  const repo = getDataRepository();
  const [bookings, services, offers, gallery, stylists, reviews] =
    await Promise.all([
      repo.getBookings(),
      repo.getServices(true),
      repo.getOffers(true),
      repo.getGallery(),
      repo.getStylists(true),
      repo.getReviews(true),
    ]);

  const today = getKolkataDateString();
  const newRequests = bookings.filter((b) => b.status === "new");
  const todaysBookings = bookings.filter(
    (b) => b.date === today && b.status !== "cancelled"
  );
  const upcomingBookings = bookings.filter(
    (b) => b.date > today && (b.status === "new" || b.status === "confirmed")
  );

  const cards = [
    {
      label: "New Requests",
      value: newRequests.length,
      href: "/admin/bookings?status=new",
      icon: Sparkles,
      accent: "bg-gold/25 text-ink",
    },
    {
      label: "Today's Appointments",
      value: todaysBookings.length,
      href: `/admin/bookings?date=${today}`,
      icon: Clock,
      accent: "bg-beige text-ink",
    },
    {
      label: "Upcoming Requests",
      value: upcomingBookings.length,
      href: "/admin/bookings",
      icon: CalendarCheck,
      accent: "bg-beige text-ink",
    },
    {
      label: "Active Services",
      value: services.filter((s) => s.isVisible).length,
      href: "/admin/services",
      icon: Scissors,
      accent: "bg-beige text-ink",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Overview of booking requests and salon content ({offers.length} offers ·{" "}
          {gallery.length} gallery items · {stylists.length} stylists ·{" "}
          {reviews.length} reviews).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="rounded-2xl border border-beige-border bg-cream-card p-5 shadow-xs transition-shadow hover:border-gold hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {card.label}
                </span>
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-4 w-4 text-deep-gold" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-ink">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {[
          {
            title: "New Requests",
            items: newRequests.slice(0, 6),
            empty: "No pending new requests.",
          },
          {
            title: "Today (" + today + ")",
            items: todaysBookings.slice(0, 6),
            empty: "No bookings scheduled for today.",
          },
          {
            title: "Upcoming",
            items: upcomingBookings.slice(0, 6),
            empty: "No upcoming confirmed or new requests.",
          },
        ].map((section) => (
          <section
            key={section.title}
            className="rounded-2xl border border-beige-border bg-cream-card p-5 shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-beige-border pb-3">
              <h2 className="font-display text-lg font-semibold text-ink">
                {section.title}
              </h2>
              <Link
                href="/admin/bookings"
                className="inline-flex items-center gap-1 text-xs font-semibold text-deep-gold hover:underline"
              >
                <span>All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {section.items.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-muted">
                {section.empty}
              </p>
            ) : (
              <ul className="divide-y divide-beige-border">
                {section.items.map((b) => (
                  <li key={b.id} className="py-3 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-ink">
                          {b.customerName}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {b.serviceName} · {b.date} at {b.timeSlot}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-deep-gold">
                          {b.referenceCode} · {b.status}
                        </p>
                      </div>
                      <a
                        href={buildWhatsAppUrl(
                          `Hi ${b.customerName}, regarding your Hair Chemistry appointment request (${b.referenceCode}) for ${b.serviceName} on ${b.date} at ${b.timeSlot}:`,
                          `91${b.phone}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${b.customerName}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-beige-border bg-beige/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
                      >
                        <MessageCircle
                          className="h-3.5 w-3.5 text-deep-gold"
                          aria-hidden="true"
                        />
                        <span>WA</span>
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
