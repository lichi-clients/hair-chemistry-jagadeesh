"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Pencil, Eye, EyeOff, Upload } from "lucide-react";
import type { ServiceCategory, ServiceItem } from "@/lib/types";
import {
  deleteServiceAction,
  saveServiceAction,
} from "@/app/admin/actions";
import { uploadMediaFile } from "@/lib/upload-client";
import { getMediaObjectClass } from "@/lib/image-fit";
import { FeedbackBanner } from "./FeedbackBanner";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";
import { AdminModal } from "./AdminModal";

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    success?: string;
    error?: string;
  }>({});
  const [isPending, startTransition] = useTransition();

  const openAddModal = () => {
    setFeedback({});
    setModalError(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder:
        services.reduce((max, s) => Math.max(max, s.sortOrder), 0) + 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (s: ServiceItem) => {
    setFeedback({});
    setModalError(null);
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
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isPending || uploading) return;
    setIsModalOpen(false);
    setModalError(null);
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setModalError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    setModalError(null);
    setUploading(true);
    try {
      const url = await uploadMediaFile(file);
      setForm((prev) => ({
        ...prev,
        imageUrl: url,
        imageAlt: prev.imageAlt.trim() || prev.name || file.name,
      }));
    } catch (err) {
      setModalError((err as Error).message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setFeedback({});
    const payload = {
      ...form,
      slug: form.slug.trim() || toSlug(form.name),
      imageAlt: form.imageAlt.trim() || form.name,
    };

    startTransition(async () => {
      const res = await saveServiceAction(payload);
      if (!res.ok || !res.data) {
        setModalError(res.error || "Failed to save service.");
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
      setIsModalOpen(false);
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Services
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Add, edit, price, show/hide, or remove services shown on the public
            site.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Service</span>
        </button>
      </div>

      <FeedbackBanner success={feedback.success} error={feedback.error} />

      <AdminModal
        open={isModalOpen}
        title={form.id ? "Edit Service" : "Add New Service"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalError && <FeedbackBanner error={modalError} />}

          <div className="grid gap-4 sm:grid-cols-2">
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
                  setForm({
                    ...form,
                    category: e.target.value as ServiceCategory,
                  })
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

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">
                Service Image (JPG, PNG, WebP · max 25 MB) *
              </label>
              <div className="mt-1.5 flex flex-col gap-3 rounded-xl border border-beige-border bg-cream/60 p-3 sm:flex-row sm:items-center">
                {form.imageUrl && (
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-beige-border bg-beige">
                    <Image
                      src={form.imageUrl}
                      alt={form.imageAlt || form.name || "Service preview"}
                      fill
                      unoptimized
                      sizes="80px"
                      className={getMediaObjectClass(form.imageUrl)}
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2">
                  <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-beige-border bg-beige px-3.5 py-2 text-xs font-semibold text-ink hover:bg-beige/80">
                    <Upload
                      className="h-4 w-4 text-deep-gold"
                      aria-hidden="true"
                    />
                    <span>
                      {uploading ? "Uploading..." : "Choose File to Upload"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => handleImageUpload(e.target.files?.[0])}
                    />
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Or paste /media/... or external image URL"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm({ ...form, imageUrl: e.target.value })
                    }
                    className="w-full rounded-lg border border-beige-border bg-cream-card px-3 py-1.5 text-xs text-ink"
                  />
                </div>
              </div>
            </div>

            <div>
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
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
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

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-beige-border pt-4">
            <button
              type="button"
              disabled={isPending || uploading}
              onClick={closeModal}
              className="rounded-lg border border-beige-border bg-cream px-4 py-2.5 text-sm font-semibold text-ink hover:bg-beige"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending || uploading}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover disabled:opacity-60"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>
                {isPending
                  ? "Saving..."
                  : form.id
                    ? "Save Changes"
                    : "Add Service"}
              </span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Services List */}
      <div className="space-y-3">
        {services.map((s) => (
          <article
            key={s.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-beige-border bg-cream-card p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3.5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-beige-border bg-beige">
                <Image
                  src={s.imageUrl}
                  alt={s.imageAlt}
                  fill
                  unoptimized={
                    s.imageUrl.startsWith("/uploads/") ||
                    s.imageUrl.startsWith("http")
                  }
                  sizes="64px"
                  className={getMediaObjectClass(s.imageUrl)}
                />
              </div>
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
                onClick={() => openEditModal(s)}
                className="inline-flex items-center gap-1 rounded-lg border border-beige-border bg-beige/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
              >
                <Pencil
                  className="h-3.5 w-3.5 text-deep-gold"
                  aria-hidden="true"
                />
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
