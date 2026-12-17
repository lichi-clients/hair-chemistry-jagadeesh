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

export interface CreateBookingInput {
  serviceId: string;
  serviceName: string;
  stylistId: string;
  stylistName: string;
  date: string;
  timeSlot: string;
  customerName: string;
  phone: string;
  notes: string;
}

export interface SalonRepository {
  // Public & shared reads
  getServices(includeHidden?: boolean): Promise<ServiceItem[]>;
  getOffers(includeHidden?: boolean): Promise<OfferItem[]>;
  getGallery(): Promise<GalleryItem[]>;
  getStylists(includeHidden?: boolean): Promise<StylistItem[]>;
  getReviews(includeUnapproved?: boolean): Promise<ReviewItem[]>;
  getSettings(): Promise<SiteSettings>;

  // Bookings
  createBooking(input: CreateBookingInput): Promise<BookingItem>;
  getBookings(): Promise<BookingItem[]>;
  updateBookingStatus(id: string, status: BookingStatus): Promise<BookingItem>;
  deleteBooking(id: string): Promise<void>;

  // Services CRUD
  saveService(
    input: Omit<ServiceItem, "id"> & { id?: string }
  ): Promise<ServiceItem>;
  deleteService(id: string): Promise<void>;

  // Offers CRUD
  saveOffer(input: Omit<OfferItem, "id"> & { id?: string }): Promise<OfferItem>;
  deleteOffer(id: string): Promise<void>;

  // Gallery CRUD
  saveGalleryItem(
    input: Omit<GalleryItem, "id"> & { id?: string }
  ): Promise<GalleryItem>;
  reorderGalleryItem(id: string, direction: "up" | "down"): Promise<void>;
  deleteGalleryItem(id: string): Promise<void>;

  // Stylists CRUD
  saveStylist(
    input: Omit<StylistItem, "id"> & { id?: string }
  ): Promise<StylistItem>;
  deleteStylist(id: string): Promise<void>;

  // Reviews CRUD
  saveReview(
    input: Omit<ReviewItem, "id" | "createdAt"> & {
      id?: string;
      createdAt?: string;
    }
  ): Promise<ReviewItem>;
  deleteReview(id: string): Promise<void>;

  // Settings
  updateSettings(settings: SiteSettings): Promise<SiteSettings>;
}
