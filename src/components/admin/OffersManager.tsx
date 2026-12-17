"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Eye, EyeOff } from "lucide-react";
import type { OfferItem } from "@/lib/types";
import { deleteOfferAction, saveOfferAction } from "@/app/admin/actions";
import { FeedbackBanner } from "./FeedbackBanner";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

interface OffersManagerProps {
  initialOffers: OfferItem[];
}

const EMPTY_OFFER = {
  id: undefined as string | undefined,
  title: "",
  description: "",
  priceLabel: "Ask for price",
  validUntil: "",
  isVisible: true,
  sortOrder: 1,
};

export function OffersManager({ initialOffers }: OffersManagerProps) {
  const router = useRouter();
  const [offers, setOffers] = useState(initialOffers);
  const [form, setForm] = useState(EMPTY_OFFER);
  const [feedback, setFeedback] = useState<{
    success?: string;
    error?: string;
  }>({});
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await saveOfferAction(form);
      if (!res.ok || !res.data) {
        setFeedback({ error: res.error });
        return;
      }
      const saved = res.data as OfferItem;
      setOffers((prev) => {
        const exists = prev.some((o) => o.id === saved.id);
        return exists
          ? prev.map((o) => (o.id === saved.id ? saved : o))
          : [...prev, saved];
      });
      setForm(EMPTY_OFFER);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  const handleToggleVisible = (o: OfferItem) => {
    setFeedback({});
    startTransition(async () => {
      const res = await saveOfferAction({ ...o, isVisible: !o.isVisible });
      if (!res.ok || !res.data) {
        setFeedback({ error: res.error });
        return;
      }
      const saved = res.data as OfferItem;
      setOffers((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      setFeedback({
        success: saved.isVisible ? "Offer shown on site." : "Offer hidden.",
      });
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setFeedback({});
    startTransition(async () => {
      const res = await deleteOfferAction(id);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setOffers((prev) => prev.filter((o) => o.id !== id));
      if (form.id === id) setForm(EMPTY_OFFER);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <FeedbackBanner success={feedback.success} error={feedback.error} />

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-beige-border bg-cream-card p-5 shadow-xs sm:p-6"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">
            {form.id ? "Edit Offer" : "Add Offer / Package"}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_OFFER)}
              className="text-xs font-semibold text-deep-gold hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink">
              Offer Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Price Label *
            </label>
            <input
              type="text"
              required
              value={form.priceLabel}
              onChange={(e) => setForm({ ...form, priceLabel: e.target.value })}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Valid Until (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. 31 Dec 2026"
              value={form.validUntil}
              onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Sort Order
            </label>
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink">
              Description *
            </label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={(e) =>
                  setForm({ ...form, isVisible: e.target.checked })
                }
                className="h-4 w-4 rounded accent-warm-black"
              />
              <span>Visible on /offers and Homepage Featured Offer</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{form.id ? "Save Changes" : "Add Offer"}</span>
        </button>
      </form>

      {offers.length === 0 ? (
        <div className="rounded-2xl border border-beige-border bg-cream-card p-8 text-center text-sm text-ink-muted">
          No offers added yet. Public /offers displays the WhatsApp enquiry
          state and the Home Featured Offer stays hidden.
        </div>
      ) : (
        <div className="space-y-3">
          {offers.map((o) => (
            <article
              key={o.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-beige-border bg-cream-card p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-deep-gold">
                    {o.priceLabel}
                  </span>
                  {o.validUntil && (
                    <span className="text-xs text-ink-muted">
                      Until {o.validUntil}
                    </span>
                  )}
                  {!o.isVisible && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                      Hidden
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-display text-base font-semibold text-ink">
                  {o.title}
                </h3>
                <p className="text-xs text-ink-muted">{o.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggleVisible(o)}
                  className="inline-flex items-center gap-1 rounded-lg border border-beige-border px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
                >
                  {o.isVisible ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Show</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setForm(o)}
                  className="inline-flex items-center gap-1 rounded-lg border border-beige-border bg-beige/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
                >
                  <Pencil className="h-3.5 w-3.5 text-deep-gold" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton
                  itemLabel={o.title}
                  disabled={isPending}
                  onConfirm={() => handleDelete(o.id)}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
