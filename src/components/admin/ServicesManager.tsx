"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Eye, EyeOff } from "lucide-react";
import type { ServiceCategory, ServiceItem } from "@/lib/types";
import {
  deleteServiceAction,
  saveServiceAction,
} from "@/app/admin/actions";
import { FeedbackBanner } from "./FeedbackBanner";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";

interface ServicesManagerProps {
  initialServices: ServiceItem[];
}

const CATEGORIES: ServiceCategory[] = ["Men", "Women", "Occasion", "Care"];

const EMPTY_FORM = {
  id: undefined as string | undefined,
  name: "",
  slug: "",
  category: "Men" as ServiceCategory,
  description: "",
  priceLabel: "Ask for price",
  imageUrl: "/media/photos/hero-mens-styling.webp",
  imageAlt: "",
  isPopular: false,
  isVisible: true,
  sortOrder: 10,
};

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function ServicesManager({ initialServices }: ServicesManagerProps) {
  const router = useRouter();
  const [services, setServices] = useState(initialServices);
  const [form, setForm] = useState(EMPTY_FORM);
  const [feedback, setFeedback] = useState<{
    success?: string;
    error?: string;
  }>({});
  const [isPending, startTransition] = useTransition();

  const startEdit = (s: ServiceItem) => {
    setFeedback({});
    setForm({
      id: s.id,
      name: s.name,
      slug: s.slug,
      category: s.category,
      description: s.description,
      priceLabel: s.priceLabel,
      imageUrl: s.imageUrl,
      imageAlt: s.imageAlt,
      isPopular: s.isPopular,
      isVisible: s.isVisible,
      sortOrder: s.sortOrder,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    const payload = {
      ...form,
      slug: form.slug.trim() || toSlug(form.name),
      imageAlt: form.imageAlt.trim() || form.name,
    };

    startTransition(async () => {
      const res = await saveServiceAction(payload);
      if (!res.ok || !res.data) {
        setFeedback({ error: res.error });
        return;
      }
      const saved = res.data as ServiceItem;
      setServices((prev) => {
        const exists = prev.some((s) => s.id === saved.id);
        const next = exists
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [...prev, saved];
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setForm(EMPTY_FORM);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  const handleToggleVisible = (s: ServiceItem) => {
    setFeedback({});
    startTransition(async () => {
      const res = await saveServiceAction({ ...s, isVisible: !s.isVisible });
      if (!res.ok || !res.data) {
        setFeedback({ error: res.error });
        return;
      }
      const saved = res.data as ServiceItem;
      setServices((prev) => prev.map((item) => (item.id === saved.id ? saved : item)));
      setFeedback({
        success: saved.isVisible ? "Service shown on site." : "Service hidden.",
      });
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setFeedback({});
    startTransition(async () => {
      const res = await deleteServiceAction(id);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setServices((prev) => prev.filter((s) => s.id !== id));
      if (form.id === id) setForm(EMPTY_FORM);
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
            {form.id ? "Edit Service" : "Add New Service"}
          </h2>
          {form.id && (
            <button
              type="button"
              onClick={() => setForm(EMPTY_FORM)}
              className="text-xs font-semibold text-deep-gold hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink">
              Service Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name,
                  slug: prev.id ? prev.slug : toSlug(name),
                }));
              }}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 font-mono text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Category *
            </label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as ServiceCategory })
              }
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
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
              placeholder="Ask for price or ₹500"
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Image Path / URL *
            </label>
            <input
              type="text"
              required
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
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
              Image Alt Text *
            </label>
            <input
              type="text"
              value={form.imageAlt}
              onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
              placeholder="Brief description of the photo"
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

          <div className="flex flex-wrap gap-5 sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={form.isPopular}
                onChange={(e) =>
                  setForm({ ...form, isPopular: e.target.checked })
                }
                className="h-4 w-4 rounded accent-warm-black"
              />
              <span>Show in Popular Services on Home</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={form.isVisible}
                onChange={(e) =>
                  setForm({ ...form, isVisible: e.target.checked })
                }
                className="h-4 w-4 rounded accent-warm-black"
              />
              <span>Visible on public site</span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{form.id ? "Save Changes" : "Add Service"}</span>
        </button>
      </form>

      <div className="space-y-3">
        {services.map((s) => (
          <article
            key={s.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-beige-border bg-cream-card p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-beige px-2 py-0.5 text-xs font-semibold text-ink">
                  {s.category}
                </span>
                <span className="text-xs font-bold text-deep-gold">
                  {s.priceLabel}
                </span>
                {!s.isVisible && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                    Hidden
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-display text-base font-semibold text-ink">
                {s.name}
              </h3>
              <p className="text-xs text-ink-muted">{s.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleToggleVisible(s)}
                className="inline-flex items-center gap-1 rounded-lg border border-beige-border px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
              >
                {s.isVisible ? (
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
                onClick={() => startEdit(s)}
                className="inline-flex items-center gap-1 rounded-lg border border-beige-border bg-beige/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
              >
                <Pencil className="h-3.5 w-3.5 text-deep-gold" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <ConfirmDeleteButton
                itemLabel={s.name}
                disabled={isPending}
                onConfirm={() => handleDelete(s.id)}
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
