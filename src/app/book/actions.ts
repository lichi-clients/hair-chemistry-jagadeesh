"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getDataMode, getDataRepository } from "@/lib/data";
import { getKolkataDateString } from "@/lib/date";
import { checkBookingRateLimit } from "@/lib/rate-limit";
import { bookingCreateSchema } from "@/lib/validators";

export interface BookingActionResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  booking?: {
    referenceCode: string;
    serviceName: string;
    stylistName: string;
    date: string;
    timeSlot: string;
    customerName: string;
    phone: string;
    notes: string;
  };
}

export async function createBookingAction(
  payload: unknown
): Promise<BookingActionResult> {
  if (getDataMode() === "locked") {
    return {
      ok: false,
      error:
        "Online booking storage is not connected yet. Please call or WhatsApp us directly.",
    };
  }

  const parsed = bookingCreateSchema.safeParse(payload);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors,
    };
  }

  // Honeypot check
  if (parsed.data.honeypot && parsed.data.honeypot.trim() !== "") {
    return {
      ok: false,
      error: "Unable to submit request. Please call or WhatsApp the salon.",
    };
  }

  // Reject past dates in Asia/Kolkata
  const today = getKolkataDateString();
  if (parsed.data.date < today) {
    return {
      ok: false,
      error: "Please choose today or a future date.",
      fieldErrors: { date: "Please choose today or a future date." },
    };
  }

  // Rate limit by IP (Postgres-backed in Supabase mode, in-memory in local dev)
  const headerList = await headers();
  const ip =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headerList.get("x-real-ip") ||
    "local";
  const rl = await checkBookingRateLimit(`book:${ip}`, 5, 600);
  if (!rl.allowed) {
    return {
      ok: false,
      error: `Too many requests. Please wait ${rl.retryAfterSec} seconds or message us on WhatsApp.`,
    };
  }

  const repo = getDataRepository();
  const [services, stylists] = await Promise.all([
    repo.getServices(false),
    repo.getStylists(false),
  ]);

  const service = services.find((s) => s.slug === parsed.data.serviceSlug);
  if (!service) {
    return {
      ok: false,
      error: "Selected service is no longer available.",
      fieldErrors: { serviceSlug: "Please choose an available service." },
    };
  }

  const stylist =
    parsed.data.stylistId === "any"
      ? null
      : stylists.find((st) => st.id === parsed.data.stylistId) ?? null;

  const created = await repo.createBooking({
    serviceId: service.id,
    serviceName: service.name,
    stylistId: stylist ? stylist.id : "any",
    stylistName: stylist ? stylist.name : "Any available stylist",
    date: parsed.data.date,
    timeSlot: parsed.data.timeSlot,
    customerName: parsed.data.customerName,
    phone: parsed.data.phone,
    notes: parsed.data.notes ?? "",
  });

  revalidatePath("/admin");
  revalidatePath("/admin/bookings");

  return {
    ok: true,
    booking: {
      referenceCode: created.referenceCode,
      serviceName: created.serviceName,
      stylistName: created.stylistName,
      date: created.date,
      timeSlot: created.timeSlot,
      customerName: created.customerName,
      phone: created.phone,
      notes: created.notes,
    },
  };
}
