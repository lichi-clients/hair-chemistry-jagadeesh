"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Upload, ArrowUp, ArrowDown, Pencil } from "lucide-react";
import type { GalleryCategory, GalleryItem, MediaType } from "@/lib/types";
import {
  deleteGalleryItemAction,
  reorderGalleryItemAction,
  saveGalleryItemAction,
} from "@/app/admin/actions";
import { uploadMediaFile } from "@/lib/upload-client";
import { FeedbackBanner } from "./FeedbackBanner";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";
import { AdminModal } from "./AdminModal";

interface GalleryManagerProps {
  initialItems: GalleryItem[];
}

const CATEGORIES: GalleryCategory[] = ["Men", "Women", "Bridal & Occasion"];

const EMPTY_FORM = {
  id: undefined as string | undefined,
  title: "",
  category: "Men" as GalleryCategory,
  mediaType: "photo" as MediaType,
  mediaUrl: "",
  posterUrl: "",
  alt: "",
  aspect: "portrait" as "portrait" | "square",
  featuredHome: false,
  sortOrder: 20,
};

export function GalleryManager({ initialItems }: GalleryManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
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
      sortOrder: items.reduce((max, g) => Math.max(max, g.sortOrder), 0) + 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    setFeedback({});
    setModalError(null);
    setForm({
      id: item.id,
      title: item.title,
      category: item.category,
      mediaType: item.mediaType,
      mediaUrl: item.mediaUrl,
      posterUrl: item.posterUrl ?? "",
      alt: item.alt,
      aspect: item.aspect ?? "portrait",
      featuredHome: item.featuredHome,
      sortOrder: item.sortOrder,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isPending || uploading) return;
    setIsModalOpen(false);
    setModalError(null);
  };

  const handleFileUpload = async (
    file: File | undefined,
    field: "mediaUrl" | "posterUrl"
  ) => {
    if (!file) return;
    setModalError(null);
    setUploading(true);
    try {
      const url = await uploadMediaFile(file);
      const isVideo = file.type.startsWith("video/");
      setForm((prev) => ({
        ...prev,
        [field]: url,
        mediaType:
          field === "mediaUrl" ? (isVideo ? "video" : "photo") : prev.mediaType,
      }));
    } catch (err) {
      setModalError((err as Error).message || "Upload failed.");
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
      alt: form.alt.trim() || form.title,
      posterUrl: form.posterUrl.trim() || undefined,
    };

    startTransition(async () => {
      const res = await saveGalleryItemAction(payload);
      if (!res.ok || !res.data) {
        setModalError(res.error || "Failed to save gallery item.");
        return;
      }
      const saved = res.data as GalleryItem;
      setItems((prev) => {
        const exists = prev.some((g) => g.id === saved.id);
        const next = exists
          ? prev.map((g) => (g.id === saved.id ? saved : g))
          : [...prev, saved];
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setForm(EMPTY_FORM);
      setIsModalOpen(false);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  const handleReorder = (id: string, direction: "up" | "down") => {
    setFeedback({});
    startTransition(async () => {
      const res = await reorderGalleryItemAction(id, direction);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setItems((prev) => {
        const sorted = [...prev].sort((a, b) => a.sortOrder - b.sortOrder);
        const idx = sorted.findIndex((g) => g.id === id);
        const swap = direction === "up" ? idx - 1 : idx + 1;
        if (idx === -1 || swap < 0 || swap >= sorted.length) return prev;
        const tempOrder = sorted[idx].sortOrder;
        sorted[idx] = { ...sorted[idx], sortOrder: sorted[swap].sortOrder };
        sorted[swap] = { ...sorted[swap], sortOrder: tempOrder };
        return sorted.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setFeedback({});
    startTransition(async () => {
      const res = await deleteGalleryItemAction(id);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setItems((prev) => prev.filter((g) => g.id !== id));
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
            Gallery
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Upload photos or videos, categorize, reorder, or remove gallery
            items.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Gallery Item</span>
        </button>
      </div>

      <FeedbackBanner success={feedback.success} error={feedback.error} />

      <AdminModal
        open={isModalOpen}
        title={form.id ? "Edit Gallery Item" : "Upload / Add Gallery Item"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalError && <FeedbackBanner error={modalError} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink">
                Title *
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
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as GalleryCategory,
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
                Media Type *
              </label>
              <select
                value={form.mediaType}
                onChange={(e) =>
                  setForm({ ...form, mediaType: e.target.value as MediaType })
                }
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              >
                <option value="photo">Photo</option>
                <option value="video">Video</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Aspect Ratio
              </label>
              <select
                value={form.aspect}
                onChange={(e) =>
                  setForm({
                    ...form,
                    aspect: e.target.value as "portrait" | "square",
                  })
                }
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              >
                <option value="portrait">Portrait (4:5)</option>
                <option value="square">Square (1:1)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">
                Upload Photo or Video (JPG, PNG, WebP, MP4, WebM · max 25 MB) *
              </label>
              <div className="mt-1.5 flex flex-col gap-3 rounded-xl border border-beige-border bg-cream/60 p-3 sm:flex-row sm:items-center">
                {form.mediaUrl && form.mediaType === "photo" && (
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-beige-border bg-beige">
                    <Image
                      src={form.mediaUrl}
                      alt={form.alt || form.title || "Gallery preview"}
                      fill
                      unoptimized
                      sizes="80px"
                      className="object-contain"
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
                      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) =>
                        handleFileUpload(e.target.files?.[0], "mediaUrl")
                      }
                    />
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Or paste /media/... or uploaded path"
                    value={form.mediaUrl}
                    onChange={(e) =>
                      setForm({ ...form, mediaUrl: e.target.value })
                    }
                    className="w-full rounded-lg border border-beige-border bg-cream-card px-3 py-1.5 text-xs text-ink"
                  />
                </div>
              </div>
            </div>

            {form.mediaType === "video" && (
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink">
                  Video Poster Image (optional)
                </label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-beige-border bg-beige px-3.5 py-2 text-xs font-semibold text-ink hover:bg-beige/80">
                    <Upload
                      className="h-4 w-4 text-deep-gold"
                      aria-hidden="true"
                    />
                    <span>Upload Poster</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) =>
                        handleFileUpload(e.target.files?.[0], "posterUrl")
                      }
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="/media/posters/..."
                    value={form.posterUrl}
                    onChange={(e) =>
                      setForm({ ...form, posterUrl: e.target.value })
                    }
                    className="flex-1 rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
                  />
                </div>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">
                Alt Text / Description
              </label>
              <input
                type="text"
                value={form.alt}
                onChange={(e) => setForm({ ...form, alt: e.target.value })}
                placeholder="Accessible description of the photo or video"
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={form.featuredHome}
                  onChange={(e) =>
                    setForm({ ...form, featuredHome: e.target.checked })
                  }
                  className="h-4 w-4 rounded accent-warm-black"
                />
                <span>Feature on Homepage</span>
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
                    : "Add to Gallery"}
              </span>
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Gallery Grid (full uncropped subject visible in square beige frame) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <article
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs"
          >
            <div className="relative aspect-square w-full bg-beige/55">
              {item.mediaType === "video" ? (
                <video
                  src={item.mediaUrl}
                  poster={item.posterUrl}
                  preload="none"
                  muted
                  playsInline
                  className="h-full w-full object-contain bg-warm-black"
                />
              ) : (
                <Image
                  src={item.mediaUrl}
                  alt={item.alt}
                  fill
                  unoptimized={
                    item.mediaUrl.startsWith("/uploads/") ||
                    item.mediaUrl.startsWith("http")
                  }
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-contain p-1"
                />
              )}
              <span className="absolute left-2.5 top-2.5 rounded-full border border-gold/30 bg-warm-black/85 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                {item.mediaType === "video" ? "Video" : "Photo"} · {item.category}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <h3 className="font-display text-base font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-0.5 truncate text-xs text-ink-muted">
                  {item.mediaUrl}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-beige-border pt-3">
                <button
                  type="button"
                  disabled={isPending || idx === 0}
                  onClick={() => handleReorder(item.id, "up")}
                  aria-label={`Move ${item.title} up`}
                  className="rounded-lg border border-beige-border p-1.5 text-ink hover:bg-beige disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending || idx === items.length - 1}
                  onClick={() => handleReorder(item.id, "down")}
                  aria-label={`Move ${item.title} down`}
                  className="rounded-lg border border-beige-border p-1.5 text-ink hover:bg-beige disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => openEditModal(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-beige-border bg-beige/60 px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-beige"
                >
                  <Pencil
                    className="h-3.5 w-3.5 text-deep-gold"
                    aria-hidden="true"
                  />
                  <span>Edit</span>
                </button>
                <ConfirmDeleteButton
                  itemLabel={item.title}
                  disabled={isPending}
                  onConfirm={() => handleDelete(item.id)}
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
