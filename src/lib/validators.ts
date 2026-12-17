import { z } from "zod";

export const serviceInputSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug can only use lowercase letters, numbers, and hyphens."),
  name: z.string().trim().min(2, "Service name is required.").max(80),
  category: z.enum(["Men", "Women", "Occasion", "Care"]),
  description: z.string().trim().min(5, "Description is required.").max(300),
  priceLabel: z.string().trim().min(1).max(40).default("Ask for price"),
  imageUrl: z.string().trim().min(1, "Image path or URL is required."),
  imageAlt: z.string().trim().min(2, "Image alt text is required.").max(160),
  isPopular: z.boolean(),
  isVisible: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export const offerInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Offer title is required.").max(90),
  description: z.string().trim().min(4, "Offer description is required.").max(320),
  priceLabel: z.string().trim().min(1).max(40).default("Ask for price"),
  validUntil: z.string().trim().max(40).default(""),
  isVisible: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export const galleryInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Title is required.").max(80),
  category: z.enum(["Men", "Women", "Bridal & Occasion"]),
  mediaType: z.enum(["photo", "video"]),
  mediaUrl: z.string().trim().min(1, "Media file is required."),
  posterUrl: z.string().trim().optional(),
  alt: z.string().trim().min(2, "Description/alt text is required.").max(160),
  aspect: z.enum(["portrait", "square"]).default("portrait"),
  featuredHome: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export const stylistInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Stylist name is required.").max(70),
  role: z.string().trim().max(70).default(""),
  specialty: z.string().trim().max(120).default(""),
  bio: z.string().trim().max(320).default(""),
  photoUrl: z.string().trim().default(""),
  isVisible: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999),
});

export const reviewInputSchema = z.object({
  id: z.string().optional(),
  authorName: z.string().trim().min(2, "Author name is required.").max(70),
  serviceName: z.string().trim().max(80).default(""),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(4, "Review text is required.").max(400),
  isApproved: z.boolean(),
});

export const settingsInputSchema = z.object({
  phoneDisplay: z.string().trim().min(6, "Phone display is required.").max(30),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, "Enter digits only with country code (e.g. 917386756916)."),
  hours: z.string().trim().max(120).default(""),
  instagramEnabled: z.boolean(),
  instagramHandle: z.string().trim().max(60).default(""),
  timeSlotsRaw: z.string().trim().min(3, "Provide at least one time slot."),
  heroTitle: z.string().trim().min(5, "Hero title is required.").max(120),
  heroSubtitle: z.string().trim().min(10, "Hero subtitle is required.").max(260),
  aboutTeaser: z.string().trim().min(10, "About teaser is required.").max(320),
});

export const bookingCreateSchema = z.object({
  serviceSlug: z.string().trim().min(1, "Please select a service."),
  stylistId: z.string().trim().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a valid date."),
  timeSlot: z.string().trim().min(1, "Please select a time slot."),
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80, "Name is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number."),
  notes: z.string().trim().max(400, "Notes must be under 400 characters.").default(""),
  honeypot: z.string().optional(),
});

export const bookingStatusSchema = z.enum([
  "new",
  "confirmed",
  "completed",
  "cancelled",
]);
