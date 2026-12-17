"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Check, EyeOff, Pencil, Star } from "lucide-react";
import type { ReviewItem } from "@/lib/types";
import { deleteReviewAction, saveReviewAction } from "@/app/admin/actions";
import { FeedbackBanner } from "./FeedbackBanner";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";
import { AdminModal } from "./AdminModal";

interface ReviewsManagerProps {
  initialReviews: ReviewItem[];
}

const EMPTY_REVIEW = {
  id: undefined as string | undefined,
  authorName: "",
  serviceName: "",
  rating: 5,
  comment: "",
  isApproved: true,
};

export function ReviewsManager({ initialReviews }: ReviewsManagerProps) {
  const router = useRouter();
  const [reviews, setReviews] = useState(initialReviews);
  const [form, setForm] = useState(EMPTY_REVIEW);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    success?: string;
    error?: string;
  }>({});
  const [isPending, startTransition] = useTransition();

  const openAddModal = () => {
    setFeedback({});
    setModalError(null);
    setForm(EMPTY_REVIEW);
    setIsModalOpen(true);
  };

  const openEditModal = (r: ReviewItem) => {
    setFeedback({});
    setModalError(null);
    setForm({
      id: r.id,
      authorName: r.authorName,
      serviceName: r.serviceName,
      rating: r.rating,
      comment: r.comment,
      isApproved: r.isApproved,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isPending) return;
    setIsModalOpen(false);
    setModalError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setFeedback({});
    startTransition(async () => {
      const res = await saveReviewAction(form);
      if (!res.ok || !res.data) {
        setModalError(res.error || "Failed to save review.");
        return;
      }
      const saved = res.data as ReviewItem;
      setReviews((prev) => {
        const exists = prev.some((r) => r.id === saved.id);
        return exists
          ? prev.map((r) => (r.id === saved.id ? saved : r))
          : [saved, ...prev];
      });
      setForm(EMPTY_REVIEW);
      setIsModalOpen(false);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  const handleToggleApprove = (r: ReviewItem) => {
    setFeedback({});
    startTransition(async () => {
      const res = await saveReviewAction({
        ...r,
        isApproved: !r.isApproved,
      });
      if (!res.ok || !res.data) {
        setFeedback({ error: res.error });
        return;
      }
      const saved = res.data as ReviewItem;
      setReviews((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      setFeedback({
        success: saved.isApproved ? "Review approved." : "Review hidden.",
      });
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setFeedback({});
    startTransition(async () => {
      const res = await deleteReviewAction(id);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setReviews((prev) => prev.filter((r) => r.id !== id));
      if (form.id === id) setForm(EMPTY_REVIEW);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Reviews
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Add, approve, hide, or delete real client reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Review</span>
        </button>
      </div>

      <FeedbackBanner success={feedback.success} error={feedback.error} />

      <AdminModal
        open={isModalOpen}
        title={form.id ? "Edit Review" : "Add Verified Client Review"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalError && <FeedbackBanner error={modalError} />}

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-ink">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={form.authorName}
                onChange={(e) =>
                  setForm({ ...form, authorName: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Service (optional)
              </label>
              <input
                type="text"
                value={form.serviceName}
                onChange={(e) =>
                  setForm({ ...form, serviceName: e.target.value })
                }
                placeholder="e.g. Permanent Smoothing"
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Rating (1–5) *
              </label>
              <select
                value={form.rating}
                onChange={(e) =>
                  setForm({ ...form, rating: Number(e.target.value) })
                }
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Stars
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-ink">
                Review Comment *
              </label>
              <textarea
                rows={3}
                required
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.isApproved}
                  onChange={(e) =>
                    setForm({ ...form, isApproved: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-warm-black"
                />
                <span>Approved (shows on Homepage)</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-beige-border pt-4">
            <button
              type="button"
              disabled={isPending}
              onClick={closeModal}
              className="rounded-lg border border-beige-border bg-cream px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {isPending
                  ? "Saving..."
                  : form.id
                    ? "Save Changes"
                    : "Add Review"}
              </span>
            </button>
          </div>
        </form>
      </AdminModal>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-beige-border bg-cream-card p-8 text-center text-sm text-ink-muted">
          No reviews added yet. The Reviews section on the Homepage remains
          hidden until at least one approved review exists.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <article
              key={r.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-beige-border bg-cream-card p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-0.5 text-gold">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-xs font-semibold text-ink">
                    {r.authorName}
                  </span>
                  {r.serviceName && (
                    <span className="text-xs text-ink-muted">
                      · {r.serviceName}
                    </span>
                  )}
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      r.isApproved
                        ? "bg-beige text-ink"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {r.isApproved ? "Approved" : "Hidden"}
                  </span>
                </div>
                <p className="mt-1.5 text-sm text-ink-muted">
                  &ldquo;{r.comment}&rdquo;
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleApprove(r)}
                  className="inline-flex items-center gap-1 rounded-lg border border-beige-border px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
                >
                  {r.isApproved ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-deep-gold"
                        aria-hidden="true"
                      />
                      <span>Approve</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => openEditModal(r)}
                  className="inline-flex items-center gap-1 rounded-lg border border-beige-border bg-beige/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
                >
                  <Pencil
                    className="h-3.5 w-3.5 text-deep-gold"
                    aria-hidden="true"
                  />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton
                  itemLabel={`review by ${r.authorName}`}
                  disabled={isPending}
                  onConfirm={() => handleDelete(r.id)}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
