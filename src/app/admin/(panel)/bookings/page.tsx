import { getDataRepository } from "@/lib/data";
import { BookingsManager } from "@/components/admin/BookingsManager";

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; date?: string }>;
}) {
  const [{ status, date }, bookings] = await Promise.all([
    searchParams,
    getDataRepository().getBookings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Bookings
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Search, filter, update appointment status, or WhatsApp guests directly.
        </p>
      </div>

      <BookingsManager
        initialBookings={bookings}
        initialStatus={status || "all"}
        initialDate={date || ""}
      />
    </div>
  );
}
