export const SALON_INFO = {
  brandShort: "Hair Chemistry",
  fullName: "Hair Chemistry – Unisex Family Salon",
  ownerBrand: "Jagadeesh",
  address:
    "59-8-13, Polyclinic Rd, Gayatri Nagar, Kala Nagar, Krishna Nagar, Benz Circle, Vijayawada, Andhra Pradesh 520008",
  shortLocation: "Benz Circle, Vijayawada",
  phoneDisplay: "+91 73867 56916",
  phoneHref: "tel:+917386756916",
  whatsappNumber: "917386756916",
  defaultInstagramHandle: "hair_chemistry_jagadhish",
  mapQuery:
    "Hair Chemistry Unisex Family Salon, 59-8-13, Polyclinic Rd, Benz Circle, Vijayawada, Andhra Pradesh 520008",
} as const;

export function buildWhatsAppUrl(
  message?: string,
  phone: string = SALON_INFO.whatsappNumber
): string {
  const digits = phone.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildMapEmbedUrl(query: string = SALON_INFO.mapQuery): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
}

export function buildDirectionsUrl(query: string = SALON_INFO.mapQuery): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
