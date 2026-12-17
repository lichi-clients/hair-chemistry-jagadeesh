import {
  SEED_GALLERY,
  SEED_OFFERS,
  SEED_REVIEWS,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_STYLISTS,
} from "@/lib/seed";
import { getDataMode } from "./mode";
import { localRepository } from "./local";
import { supabaseRepository } from "./supabase";
import type { SalonRepository } from "./types";

const lockedReadOnlyRepository: SalonRepository = {
  async getServices(includeHidden = false) {
    return includeHidden
      ? SEED_SERVICES
      : SEED_SERVICES.filter((s) => s.isVisible);
  },
  async getOffers(includeHidden = false) {
    return includeHidden ? SEED_OFFERS : SEED_OFFERS.filter((o) => o.isVisible);
  },
  async getGallery() {
    return SEED_GALLERY;
  },
  async getStylists(includeHidden = false) {
    return includeHidden
      ? SEED_STYLISTS
      : SEED_STYLISTS.filter((s) => s.isVisible);
  },
  async getReviews(includeUnapproved = false) {
    return includeUnapproved
      ? SEED_REVIEWS
      : SEED_REVIEWS.filter((r) => r.isApproved);
  },
  async getSettings() {
    return SEED_SETTINGS;
  },
  async createBooking() {
    throw new Error("Booking database is not connected in production.");
  },
  async getBookings() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async updateBookingStatus() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async deleteBooking() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async saveService() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async deleteService() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async saveOffer() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async deleteOffer() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async saveGalleryItem() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async reorderGalleryItem() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async deleteGalleryItem() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async saveStylist() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async deleteStylist() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async saveReview() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async deleteReview() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
  async updateSettings() {
    throw new Error("Admin access is locked until Supabase is configured.");
  },
};

export function getDataRepository(): SalonRepository {
  const mode = getDataMode();
  if (mode === "supabase") {
    return supabaseRepository;
  }
  if (mode === "local") {
    return localRepository;
  }
  return lockedReadOnlyRepository;
}

export * from "./mode";
export * from "./types";
