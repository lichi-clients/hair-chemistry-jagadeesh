export type ServiceCategory = "Men" | "Women" | "Occasion" | "Care";

export type GalleryCategory = "Men" | "Women" | "Bridal & Occasion";

export type MediaType = "photo" | "video";

export type BookingStatus = "new" | "confirmed" | "completed" | "cancelled";

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  category: ServiceCategory;
  description: string;
  priceLabel: string;
  imageUrl: string;
  imageAlt: string;
  isPopular: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export interface OfferItem {
  id: string;
  title: string;
  description: string;
  priceLabel: string;
  validUntil: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  mediaType: MediaType;
  mediaUrl: string;
  posterUrl?: string;
  alt: string;
  aspect?: "portrait" | "square";
  featuredHome: boolean;
  sortOrder: number;
}

export interface StylistItem {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  photoUrl: string;
  isVisible: boolean;
  sortOrder: number;
}

export interface ReviewItem {
  id: string;
  authorName: string;
  serviceName: string;
  rating: number;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface SiteSettings {
  phoneDisplay: string;
  whatsappNumber: string;
  hours: string;
  instagramEnabled: boolean;
  instagramHandle: string;
  timeSlots: string[];
  heroTitle: string;
  heroSubtitle: string;
  aboutTeaser: string;
}

export interface BookingItem {
  id: string;
  referenceCode: string;
  serviceId: string;
  serviceName: string;
  stylistId: string;
  stylistName: string;
  date: string;
  timeSlot: string;
  customerName: string;
  phone: string;
  notes: string;
  status: BookingStatus;
  createdAt: string;
}
