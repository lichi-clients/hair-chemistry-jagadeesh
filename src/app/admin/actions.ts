"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  loginAdmin,
  logoutAdmin,
  requireAdminSession,
} from "@/lib/auth";
import { getDataRepository } from "@/lib/data";
import {
  bookingStatusSchema,
  galleryInputSchema,
  offerInputSchema,
  reviewInputSchema,
  serviceInputSchema,
  settingsInputSchema,
  stylistInputSchema,
} from "@/lib/validators";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  message?: string;
  data?: T;
}

function revalidateAllPublicAndAdmin() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/offers");
  revalidatePath("/gallery");
  revalidatePath("/stylists");
  revalidatePath("/about");
  revalidatePath("/contact");
  revalidatePath("/book");
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
  revalidatePath("/admin/services");
  revalidatePath("/admin/offers");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/stylists");
  revalidatePath("/admin/reviews");
  revalidatePath("/admin/settings");
}

export async function adminLoginAction(
  email: string,
  password: string
): Promise<ActionResult> {
  if (!email.trim() || !password) {
    return { ok: false, error: "Email and password are required." };
  }
  const result = await loginAdmin(email, password);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }
  return { ok: true };
}

export async function adminLogoutAction(): Promise<void> {
  await logoutAdmin();
  redirect("/admin/login");
}

export async function updateBookingStatusAction(
  id: string,
  status: string
): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsedStatus = bookingStatusSchema.parse(status);
    const repo = getDataRepository();
    const updated = await repo.updateBookingStatus(id, parsedStatus);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Booking status updated.", data: updated };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to update status." };
  }
}

export async function deleteBookingAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const repo = getDataRepository();
    await repo.deleteBooking(id);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Booking deleted." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to delete booking." };
  }
}

export async function saveServiceAction(payload: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = serviceInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid service details.",
      };
    }
    const repo = getDataRepository();
    const saved = await repo.saveService(parsed.data);
    revalidateAllPublicAndAdmin();
    return {
      ok: true,
      message: parsed.data.id ? "Service updated." : "Service added.",
      data: saved,
    };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to save service." };
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const repo = getDataRepository();
    await repo.deleteService(id);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Service deleted." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to delete service." };
  }
}

export async function saveOfferAction(payload: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = offerInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid offer details.",
      };
    }
    const repo = getDataRepository();
    const saved = await repo.saveOffer(parsed.data);
    revalidateAllPublicAndAdmin();
    return {
      ok: true,
      message: parsed.data.id ? "Offer updated." : "Offer added.",
      data: saved,
    };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to save offer." };
  }
}

export async function deleteOfferAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const repo = getDataRepository();
    await repo.deleteOffer(id);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Offer deleted." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to delete offer." };
  }
}

export async function saveGalleryItemAction(payload: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = galleryInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid gallery item.",
      };
    }
    const repo = getDataRepository();
    const saved = await repo.saveGalleryItem(parsed.data);
    revalidateAllPublicAndAdmin();
    return {
      ok: true,
      message: parsed.data.id ? "Gallery item updated." : "Gallery item added.",
      data: saved,
    };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to save gallery item." };
  }
}

export async function reorderGalleryItemAction(
  id: string,
  direction: "up" | "down"
): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const repo = getDataRepository();
    await repo.reorderGalleryItem(id, direction);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Gallery order updated." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to reorder item." };
  }
}

export async function deleteGalleryItemAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const repo = getDataRepository();
    await repo.deleteGalleryItem(id);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Gallery item deleted." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to delete item." };
  }
}

export async function saveStylistAction(payload: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = stylistInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid stylist details.",
      };
    }
    const repo = getDataRepository();
    const saved = await repo.saveStylist(parsed.data);
    revalidateAllPublicAndAdmin();
    return {
      ok: true,
      message: parsed.data.id ? "Stylist updated." : "Stylist added.",
      data: saved,
    };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to save stylist." };
  }
}

export async function deleteStylistAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const repo = getDataRepository();
    await repo.deleteStylist(id);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Stylist deleted." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to delete stylist." };
  }
}

export async function saveReviewAction(payload: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = reviewInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid review details.",
      };
    }
    const repo = getDataRepository();
    const saved = await repo.saveReview(parsed.data);
    revalidateAllPublicAndAdmin();
    return {
      ok: true,
      message: parsed.data.id ? "Review updated." : "Review added.",
      data: saved,
    };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to save review." };
  }
}

export async function deleteReviewAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const repo = getDataRepository();
    await repo.deleteReview(id);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Review deleted." };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to delete review." };
  }
}

export async function updateSettingsAction(payload: unknown): Promise<ActionResult> {
  try {
    await requireAdminSession();
    const parsed = settingsInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid settings values.",
      };
    }

    const timeSlots = parsed.data.timeSlotsRaw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (timeSlots.length === 0) {
      return { ok: false, error: "Provide at least one valid time slot." };
    }

    const repo = getDataRepository();
    const updated = await repo.updateSettings({
      phoneDisplay: parsed.data.phoneDisplay,
      whatsappNumber: parsed.data.whatsappNumber,
      hours: parsed.data.hours,
      instagramEnabled: parsed.data.instagramEnabled,
      instagramHandle: parsed.data.instagramHandle.replace(/^@/, ""),
      timeSlots,
      heroTitle: parsed.data.heroTitle,
      heroSubtitle: parsed.data.heroSubtitle,
      aboutTeaser: parsed.data.aboutTeaser,
    });
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Salon settings saved.", data: updated };
  } catch (err) {
    return { ok: false, error: (err as Error).message || "Failed to update settings." };
  }
}
