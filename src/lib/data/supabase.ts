import crypto from "crypto";
import { getKolkataCompactDate } from "@/lib/date";
import { SEED_SETTINGS } from "@/lib/seed";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import type {
  BookingItem,
  BookingStatus,
  GalleryItem,
  OfferItem,
  ReviewItem,
  ServiceItem,
  SiteSettings,
  StylistItem,
} from "@/lib/types";
import type { CreateBookingInput, SalonRepository } from "./types";

const STORAGE_BUCKET = "salon-media";

function makeId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function makeReferenceCode(): string {
  const datePart = getKolkataCompactDate();
  const randPart = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `HC-${datePart}-${randPart}`;
}

function extractBucketPath(url?: string | null): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(url.slice(idx + marker.length));
}

async function removeStorageObjectIfOwned(url?: string | null): Promise<void> {
  const objectPath = extractBucketPath(url);
  if (!objectPath) return;
  const supabase = await createSupabaseServerClient();
  await supabase.storage.from(STORAGE_BUCKET).remove([objectPath]);
}

function mapService(row: Record<string, unknown>): ServiceItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: row.category as ServiceItem["category"],
    description: String(row.description),
    priceLabel: String(row.price_label ?? "Ask for price"),
    imageUrl: String(row.image_url),
    imageAlt: String(row.image_alt),
    isPopular: Boolean(row.is_popular),
    isVisible: Boolean(row.is_visible),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapOffer(row: Record<string, unknown>): OfferItem {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    priceLabel: String(row.price_label ?? "Ask for price"),
    validUntil: String(row.valid_until ?? ""),
    isVisible: Boolean(row.is_visible),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapGallery(row: Record<string, unknown>): GalleryItem {
  return {
    id: String(row.id),
    title: String(row.title),
    category: row.category as GalleryItem["category"],
    mediaType: row.media_type as GalleryItem["mediaType"],
    mediaUrl: String(row.media_url),
    posterUrl: row.poster_url ? String(row.poster_url) : undefined,
    alt: String(row.alt),
    aspect: (row.aspect as GalleryItem["aspect"]) || "portrait",
    featuredHome: Boolean(row.featured_home),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapStylist(row: Record<string, unknown>): StylistItem {
  return {
    id: String(row.id),
    name: String(row.name),
    role: String(row.role ?? ""),
    specialty: String(row.specialty ?? ""),
    bio: String(row.bio ?? ""),
    photoUrl: String(row.photo_url ?? ""),
    isVisible: Boolean(row.is_visible),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapReview(row: Record<string, unknown>): ReviewItem {
  return {
    id: String(row.id),
    authorName: String(row.author_name),
    serviceName: String(row.service_name ?? ""),
    rating: Number(row.rating ?? 5),
    comment: String(row.comment),
    isApproved: Boolean(row.is_approved),
    createdAt: String(row.created_at),
  };
}

function mapBooking(row: Record<string, unknown>): BookingItem {
  return {
    id: String(row.id),
    referenceCode: String(row.reference_code),
    serviceId: String(row.service_id),
    serviceName: String(row.service_name),
    stylistId: String(row.stylist_id ?? "any"),
    stylistName: String(row.stylist_name ?? "Any available stylist"),
    date: String(row.date),
    timeSlot: String(row.time_slot),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    notes: String(row.notes ?? ""),
    status: row.status as BookingStatus,
    createdAt: String(row.created_at),
  };
}

function mapSettings(row: Record<string, unknown>): SiteSettings {
  return {
    phoneDisplay: String(row.phone_display ?? SEED_SETTINGS.phoneDisplay),
    whatsappNumber: String(row.whatsapp_number ?? SEED_SETTINGS.whatsappNumber),
    hours: String(row.hours ?? ""),
    instagramEnabled: Boolean(row.instagram_enabled),
    instagramHandle: String(row.instagram_handle ?? SEED_SETTINGS.instagramHandle),
    timeSlots: Array.isArray(row.time_slots)
      ? (row.time_slots as string[])
      : SEED_SETTINGS.timeSlots,
    heroTitle: String(row.hero_title ?? SEED_SETTINGS.heroTitle),
    heroSubtitle: String(row.hero_subtitle ?? SEED_SETTINGS.heroSubtitle),
    aboutTeaser: String(row.about_teaser ?? SEED_SETTINGS.aboutTeaser),
  };
}

export const supabaseRepository: SalonRepository = {
  async getServices(includeHidden = false): Promise<ServiceItem[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("services")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!includeHidden) {
      query = query.eq("is_visible", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapService);
  },

  async getOffers(includeHidden = false): Promise<OfferItem[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("offers")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!includeHidden) {
      query = query.eq("is_visible", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapOffer);
  },

  async getGallery(): Promise<GalleryItem[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapGallery);
  },

  async getStylists(includeHidden = false): Promise<StylistItem[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("stylists")
      .select("*")
      .order("sort_order", { ascending: true });
    if (!includeHidden) {
      query = query.eq("is_visible", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapStylist);
  },

  async getReviews(includeUnapproved = false): Promise<ReviewItem[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (!includeUnapproved) {
      query = query.eq("is_approved", true);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapReview);
  },

  async getSettings(): Promise<SiteSettings> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return SEED_SETTINGS;
    return mapSettings(data);
  },

  async createBooking(input: CreateBookingInput): Promise<BookingItem> {
    // Public bookings bypass direct RLS inserts via validated Server Action + service_role key
    const admin = createSupabaseAdminClient();
    const id = makeId("bk");
    const referenceCode = makeReferenceCode();

    const { data, error } = await admin
      .from("bookings")
      .insert({
        id,
        reference_code: referenceCode,
        service_id: input.serviceId,
        service_name: input.serviceName,
        stylist_id: input.stylistId,
        stylist_name: input.stylistName,
        date: input.date,
        time_slot: input.timeSlot,
        customer_name: input.customerName,
        phone: input.phone,
        notes: input.notes,
        status: "new",
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to save booking.");
    }
    return mapBooking(data);
  },

  async getBookings(): Promise<BookingItem[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(mapBooking);
  },

  async updateBookingStatus(
    id: string,
    status: BookingStatus
  ): Promise<BookingItem> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("bookings")
      .update({ status })
      .eq("id", id)
      .select("*")
      .single();
    if (error || !data) {
      throw new Error(error?.message || "Booking not found.");
    }
    return mapBooking(data);
  },

  async deleteBooking(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async saveService(input): Promise<ServiceItem> {
    const supabase = await createSupabaseServerClient();
    const id = input.id || makeId("srv");
    const row = {
      id,
      slug: input.slug,
      name: input.name,
      category: input.category,
      description: input.description,
      price_label: input.priceLabel,
      image_url: input.imageUrl,
      image_alt: input.imageAlt,
      is_popular: input.isPopular,
      is_visible: input.isVisible,
      sort_order: input.sortOrder,
    };

    const { data, error } = input.id
      ? await supabase.from("services").update(row).eq("id", id).select("*").single()
      : await supabase.from("services").insert(row).select("*").single();

    if (error || !data) throw new Error(error?.message || "Failed to save service.");
    return mapService(data);
  },

  async deleteService(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("services").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async saveOffer(input): Promise<OfferItem> {
    const supabase = await createSupabaseServerClient();
    const id = input.id || makeId("off");
    const row = {
      id,
      title: input.title,
      description: input.description,
      price_label: input.priceLabel,
      valid_until: input.validUntil,
      is_visible: input.isVisible,
      sort_order: input.sortOrder,
    };

    const { data, error } = input.id
      ? await supabase.from("offers").update(row).eq("id", id).select("*").single()
      : await supabase.from("offers").insert(row).select("*").single();

    if (error || !data) throw new Error(error?.message || "Failed to save offer.");
    return mapOffer(data);
  },

  async deleteOffer(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("offers").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async saveGalleryItem(input): Promise<GalleryItem> {
    const supabase = await createSupabaseServerClient();
    const id = input.id || makeId("gal");
    const row = {
      id,
      title: input.title,
      category: input.category,
      media_type: input.mediaType,
      media_url: input.mediaUrl,
      poster_url: input.posterUrl ?? null,
      alt: input.alt,
      aspect: input.aspect ?? "portrait",
      featured_home: input.featuredHome,
      sort_order: input.sortOrder,
    };

    const { data, error } = input.id
      ? await supabase
          .from("gallery_items")
          .update(row)
          .eq("id", id)
          .select("*")
          .single()
      : await supabase.from("gallery_items").insert(row).select("*").single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to save gallery item.");
    }
    return mapGallery(data);
  },

  async reorderGalleryItem(
    id: string,
    direction: "up" | "down"
  ): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("gallery_items")
      .select("id, sort_order")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);

    const rows = data ?? [];
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= rows.length) return;

    const current = rows[idx];
    const target = rows[swapIdx];

    const [r1, r2] = await Promise.all([
      supabase
        .from("gallery_items")
        .update({ sort_order: target.sort_order })
        .eq("id", current.id),
      supabase
        .from("gallery_items")
        .update({ sort_order: current.sort_order })
        .eq("id", target.id),
    ]);
    if (r1.error) throw new Error(r1.error.message);
    if (r2.error) throw new Error(r2.error.message);
  },

  async deleteGalleryItem(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { data: victim } = await supabase
      .from("gallery_items")
      .select("media_url, poster_url")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("gallery_items").delete().eq("id", id);
    if (error) throw new Error(error.message);

    if (victim) {
      await removeStorageObjectIfOwned(victim.media_url);
      await removeStorageObjectIfOwned(victim.poster_url);
    }
  },

  async saveStylist(input): Promise<StylistItem> {
    const supabase = await createSupabaseServerClient();
    const id = input.id || makeId("sty");
    const row = {
      id,
      name: input.name,
      role: input.role,
      specialty: input.specialty,
      bio: input.bio,
      photo_url: input.photoUrl,
      is_visible: input.isVisible,
      sort_order: input.sortOrder,
    };

    const { data, error } = input.id
      ? await supabase.from("stylists").update(row).eq("id", id).select("*").single()
      : await supabase.from("stylists").insert(row).select("*").single();

    if (error || !data) throw new Error(error?.message || "Failed to save stylist.");
    return mapStylist(data);
  },

  async deleteStylist(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { data: victim } = await supabase
      .from("stylists")
      .select("photo_url")
      .eq("id", id)
      .maybeSingle();

    const { error } = await supabase.from("stylists").delete().eq("id", id);
    if (error) throw new Error(error.message);

    if (victim) {
      await removeStorageObjectIfOwned(victim.photo_url);
    }
  },

  async saveReview(input): Promise<ReviewItem> {
    const supabase = await createSupabaseServerClient();
    const id = input.id || makeId("rev");
    const row = {
      id,
      author_name: input.authorName,
      service_name: input.serviceName,
      rating: input.rating,
      comment: input.comment,
      is_approved: input.isApproved,
    };

    const { data, error } = input.id
      ? await supabase.from("reviews").update(row).eq("id", id).select("*").single()
      : await supabase.from("reviews").insert(row).select("*").single();

    if (error || !data) throw new Error(error?.message || "Failed to save review.");
    return mapReview(data);
  },

  async deleteReview(id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) throw new Error(error.message);
  },

  async updateSettings(settings: SiteSettings): Promise<SiteSettings> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("site_settings")
      .upsert({
        id: 1,
        phone_display: settings.phoneDisplay,
        whatsapp_number: settings.whatsappNumber,
        hours: settings.hours,
        instagram_enabled: settings.instagramEnabled,
        instagram_handle: settings.instagramHandle,
        time_slots: settings.timeSlots,
        hero_title: settings.heroTitle,
        hero_subtitle: settings.heroSubtitle,
        about_teaser: settings.aboutTeaser,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(error?.message || "Failed to update settings.");
    }
    return mapSettings(data);
  },
};
