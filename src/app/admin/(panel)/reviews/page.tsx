import { getDataRepository } from "@/lib/data";
import { ReviewsManager } from "@/components/admin/ReviewsManager";

export default async function AdminReviewsPage() {
  const reviews = await getDataRepository().getReviews(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Reviews
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add, approve, hide, or delete real client reviews.
        </p>
      </div>

      <ReviewsManager initialReviews={reviews} />
    </div>
  );
}
