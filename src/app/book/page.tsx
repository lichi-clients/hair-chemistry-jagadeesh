import type { Metadata } from "next";
import { BookingFormClient } from "@/components/BookingFormClient";
import { isAdminLocked } from "@/lib/data";
import { getPublicSiteData } from "@/lib/public-data";
import { SALON_INFO } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Book Appointment",
  description: `Request a haircut, grooming, smoothing, straightening, or bridal hairstyling appointment at ${SALON_INFO.fullName}.`,
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; date?: string }>;
}) {
  const [{ service, date }, { services, stylists, settings }] =
    await Promise.all([searchParams, getPublicSiteData()]);
  const phoneHref = `tel:+${settings.whatsappNumber.replace(/\D/g, "")}`;
  const bookingLocked = isAdminLocked();

  return (
    <div>
      <section className="bg-warm-black py-12 text-cream">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Appointment Request
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-cream sm:text-4xl">
            Book an Appointment
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-cream/85 sm:text-base">
            Choose your service, preferred date, and time slot at{" "}
            {SALON_INFO.fullName}. Bookings remain a request until confirmed by
            the salon.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <BookingFormClient
          services={services}
          stylists={stylists}
          timeSlots={settings.timeSlots}
          phoneDisplay={settings.phoneDisplay}
          phoneHref={phoneHref}
          whatsappNumber={settings.whatsappNumber}
          initialServiceSlug={service}
          initialDate={date}
          bookingLocked={bookingLocked}
        />
      </section>
    </div>
  );
}
