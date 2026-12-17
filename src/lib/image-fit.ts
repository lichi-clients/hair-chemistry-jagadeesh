export function getMediaObjectClass(url?: string): string {
  if (!url) return "object-cover object-top";
  if (
    url.includes("smoothing-before-after") ||
    url.includes("about-salon-collage")
  ) {
    return "object-contain bg-beige/40";
  }
  if (url.includes("grooming-hairwash")) {
    return "object-cover object-center";
  }
  return "object-cover object-top";
}
