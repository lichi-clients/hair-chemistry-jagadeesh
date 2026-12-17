import { getDataRepository } from "@/lib/data";
import { ReviewsManager } from "@/components/admin/ReviewsManager";

export default async function AdminReviewsPage() {
  const reviews = await getDataRepository().getReviews(true);

  return <ReviewsManager initialReviews={reviews} />;
}
