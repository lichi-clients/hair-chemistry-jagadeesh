import { unstable_noStore as noStore } from "next/cache";
import { getDataRepository } from "./data";

export async function getPublicSiteData() {
  noStore();
  const repo = getDataRepository();
  const [services, offers, gallery, stylists, reviews, settings] =
    await Promise.all([
      repo.getServices(false),
      repo.getOffers(false),
      repo.getGallery(),
      repo.getStylists(false),
      repo.getReviews(false),
      repo.getSettings(),
    ]);

  return {
    services,
    offers,
    gallery,
    stylists,
    reviews,
    settings,
  };
}
