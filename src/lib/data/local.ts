import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import {
  SEED_GALLERY,
  SEED_OFFERS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_STYLISTS,
} from "@/lib/seed";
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
import { getKolkataCompactDate } from "@/lib/date";
import type { CreateBookingInput, SalonRepository } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function readJsonFile<T>(filename: string, fallback: T): Promise<T> {
  await ensureDir(DATA_DIR);
  const filePath = path.join(DATA_DIR, filename);
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      await writeJsonFile(filename, fallback);
      return structuredClone(fallback);
    }
    throw err;
  }
}

async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  await ensureDir(DATA_DIR);
  const filePath = path.join(DATA_DIR, filename);
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

function makeId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function makeReferenceCode(): string {
  const datePart = getKolkataCompactDate();
  const randPart = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `HC-${datePart}-${randPart}`;
}

export async function saveLocalUpload(file: File): Promise<string> {
  await ensureDir(UPLOADS_DIR);
  const ext = path.extname(file.name).toLowerCase() || ".bin";
  const safeName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  const target = path.join(UPLOADS_DIR, safeName);
  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(target, buffer);
  return `/uploads/${safeName}`;
}

export async function removeLocalUploadIfOwned(mediaUrl?: string): Promise<void> {
  if (!mediaUrl || !mediaUrl.startsWith("/uploads/")) return;
  const filename = path.basename(mediaUrl);
  const target = path.join(UPLOADS_DIR, filename);
  try {
    await fs.unlink(target);
  } catch {
    // Ignore missing file
  }
}

export const localRepository: SalonRepository = {
  async getServices(includeHidden = false): Promise<ServiceItem[]> {
    const items = await readJsonFile<ServiceItem[]>("services.json", SEED_SERVICES);
    const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    return includeHidden ? sorted : sorted.filter((s) => s.isVisible);
  },

  async getOffers(includeHidden = false): Promise<OfferItem[]> {
    const items = await readJsonFile<OfferItem[]>("offers.json", SEED_OFFERS);
    const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    return includeHidden ? sorted : sorted.filter((o) => o.isVisible);
  },

  async getGallery(): Promise<GalleryItem[]> {
    const items = await readJsonFile<GalleryItem[]>("gallery.json", SEED_GALLERY);
    return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async getStylists(includeHidden = false): Promise<StylistItem[]> {
    const items = await readJsonFile<StylistItem[]>("stylists.json", SEED_STYLISTS);
    const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    return includeHidden ? sorted : sorted.filter((s) => s.isVisible);
  },

  async getReviews(includeUnapproved = false): Promise<ReviewItem[]> {
    const items = await readJsonFile<ReviewItem[]>("reviews.json", SEED_REVIEWS);
    const sorted = [...items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return includeUnapproved ? sorted : sorted.filter((r) => r.isApproved);
  },

  async getSettings(): Promise<SiteSettings> {
    return readJsonFile<SiteSettings>("settings.json", SEED_SETTINGS);
  },

  async createBooking(input: CreateBookingInput): Promise<BookingItem> {
    const items = await readJsonFile<BookingItem[]>("bookings.json", []);
    const created: BookingItem = {
      id: makeId("bk"),
      referenceCode: makeReferenceCode(),
      serviceId: input.serviceId,
      serviceName: input.serviceName,
      stylistId: input.stylistId,
      stylistName: input.stylistName,
      date: input.date,
      timeSlot: input.timeSlot,
      customerName: input.customerName,
      phone: input.phone,
      notes: input.notes,
      status: "new",
      createdAt: new Date().toISOString(),
    };
    await writeJsonFile("bookings.json", [created, ...items]);
    return created;
  },

  async getBookings(): Promise<BookingItem[]> {
    const items = await readJsonFile<BookingItem[]>("bookings.json", []);
    return [...items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async updateBookingStatus(
    id: string,
    status: BookingStatus
  ): Promise<BookingItem> {
    const items = await readJsonFile<BookingItem[]>("bookings.json", []);
    const index = items.findIndex((b) => b.id === id);
    if (index === -1) throw new Error("Booking not found.");
    items[index] = { ...items[index], status };
    await writeJsonFile("bookings.json", items);
    return items[index];
  },

  async deleteBooking(id: string): Promise<void> {
    const items = await readJsonFile<BookingItem[]>("bookings.json", []);
    await writeJsonFile(
      "bookings.json",
      items.filter((b) => b.id !== id)
    );
  },

  async saveService(input) {
    const items = await readJsonFile<ServiceItem[]>("services.json", SEED_SERVICES);
    if (input.id) {
      const idx = items.findIndex((s) => s.id === input.id);
      if (idx === -1) throw new Error("Service not found.");
      items[idx] = { ...input, id: input.id };
      await writeJsonFile("services.json", items);
      return items[idx];
    }
    const created: ServiceItem = {
      ...input,
      id: makeId("srv"),
      sortOrder:
        input.sortOrder ??
        items.reduce((max, s) => Math.max(max, s.sortOrder), 0) + 1,
    };
    await writeJsonFile("services.json", [...items, created]);
    return created;
  },

  async deleteService(id: string): Promise<void> {
    const items = await readJsonFile<ServiceItem[]>("services.json", SEED_SERVICES);
    await writeJsonFile(
      "services.json",
      items.filter((s) => s.id !== id)
    );
  },

  async saveOffer(input) {
    const items = await readJsonFile<OfferItem[]>("offers.json", SEED_OFFERS);
    if (input.id) {
      const idx = items.findIndex((o) => o.id === input.id);
      if (idx === -1) throw new Error("Offer not found.");
      items[idx] = { ...input, id: input.id };
      await writeJsonFile("offers.json", items);
      return items[idx];
    }
    const created: OfferItem = {
      ...input,
      id: makeId("off"),
      sortOrder:
        input.sortOrder ??
        items.reduce((max, o) => Math.max(max, o.sortOrder), 0) + 1,
    };
    await writeJsonFile("offers.json", [...items, created]);
    return created;
  },

  async deleteOffer(id: string): Promise<void> {
    const items = await readJsonFile<OfferItem[]>("offers.json", SEED_OFFERS);
    await writeJsonFile(
      "offers.json",
      items.filter((o) => o.id !== id)
    );
  },

  async saveGalleryItem(input) {
    const items = await readJsonFile<GalleryItem[]>("gallery.json", SEED_GALLERY);
    if (input.id) {
      const idx = items.findIndex((g) => g.id === input.id);
      if (idx === -1) throw new Error("Gallery item not found.");
      items[idx] = { ...input, id: input.id };
      await writeJsonFile("gallery.json", items);
      return items[idx];
    }
    const created: GalleryItem = {
      ...input,
      id: makeId("gal"),
      sortOrder:
        input.sortOrder ??
        items.reduce((max, g) => Math.max(max, g.sortOrder), 0) + 1,
    };
    await writeJsonFile("gallery.json", [...items, created]);
    return created;
  },

  async reorderGalleryItem(
    id: string,
    direction: "up" | "down"
  ): Promise<void> {
    const items = await readJsonFile<GalleryItem[]>("gallery.json", SEED_GALLERY);
    const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((g) => g.id === id);
    if (idx === -1) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const tempOrder = sorted[idx].sortOrder;
    sorted[idx] = { ...sorted[idx], sortOrder: sorted[swapIdx].sortOrder };
    sorted[swapIdx] = { ...sorted[swapIdx], sortOrder: tempOrder };
    await writeJsonFile("gallery.json", sorted);
  },

  async deleteGalleryItem(id: string): Promise<void> {
    const items = await readJsonFile<GalleryItem[]>("gallery.json", SEED_GALLERY);
    const victim = items.find((g) => g.id === id);
    if (victim) {
      await removeLocalUploadIfOwned(victim.mediaUrl);
      await removeLocalUploadIfOwned(victim.posterUrl);
    }
    await writeJsonFile(
      "gallery.json",
      items.filter((g) => g.id !== id)
    );
  },

  async saveStylist(input) {
    const items = await readJsonFile<StylistItem[]>("stylists.json", SEED_STYLISTS);
    if (input.id) {
      const idx = items.findIndex((s) => s.id === input.id);
      if (idx === -1) throw new Error("Stylist not found.");
      items[idx] = { ...input, id: input.id };
      await writeJsonFile("stylists.json", items);
      return items[idx];
    }
    const created: StylistItem = {
      ...input,
      id: makeId("sty"),
      sortOrder:
        input.sortOrder ??
        items.reduce((max, s) => Math.max(max, s.sortOrder), 0) + 1,
    };
    await writeJsonFile("stylists.json", [...items, created]);
    return created;
  },

  async deleteStylist(id: string): Promise<void> {
    const items = await readJsonFile<StylistItem[]>("stylists.json", SEED_STYLISTS);
    const victim = items.find((s) => s.id === id);
    if (victim) {
      await removeLocalUploadIfOwned(victim.photoUrl);
    }
    await writeJsonFile(
      "stylists.json",
      items.filter((s) => s.id !== id)
    );
  },

  async saveReview(input) {
    const items = await readJsonFile<ReviewItem[]>("reviews.json", SEED_REVIEWS);
    if (input.id) {
      const idx = items.findIndex((r) => r.id === input.id);
      if (idx === -1) throw new Error("Review not found.");
      items[idx] = {
        ...input,
        id: input.id,
        createdAt: input.createdAt ?? items[idx].createdAt,
      };
      await writeJsonFile("reviews.json", items);
      return items[idx];
    }
    const created: ReviewItem = {
      ...input,
      id: makeId("rev"),
      createdAt: input.createdAt ?? new Date().toISOString(),
    };
    await writeJsonFile("reviews.json", [created, ...items]);
    return created;
  },

  async deleteReview(id: string): Promise<void> {
    const items = await readJsonFile<ReviewItem[]>("reviews.json", SEED_REVIEWS);
    await writeJsonFile(
      "reviews.json",
      items.filter((r) => r.id !== id)
    );
  },

  async updateSettings(settings: SiteSettings): Promise<SiteSettings> {
    await writeJsonFile("settings.json", settings);
    return settings;
  },
};
