"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Plus, Pencil, Upload } from "lucide-react";
import type { StylistItem } from "@/lib/types";
import {
  deleteStylistAction,
  saveStylistAction,
} from "@/app/admin/actions";
import { uploadMediaFile } from "@/lib/upload-client";
import { FeedbackBanner } from "./FeedbackBanner";
import { ConfirmDeleteButton } from "./ConfirmDeleteButton";
import { AdminModal } from "./AdminModal";

interface StylistsManagerProps {
  initialStylists: StylistItem[];
}

const EMPTY_STYLIST = {
  id: undefined as string | undefined,
  name: "",
  role: "",
  specialty: "",
  bio: "",
  photoUrl: "",
  isVisible: true,
  sortOrder: 1,
};

export function StylistsManager({ initialStylists }: StylistsManagerProps) {
  const router = useRouter();
  const [stylists, setStylists] = useState(initialStylists);
  const [form, setForm] = useState(EMPTY_STYLIST);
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
      ...EMPTY_STYLIST,
      sortOrder: stylists.reduce((max, s) => Math.max(max, s.sortOrder), 0) + 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (s: StylistItem) => {
    setFeedback({});
    setModalError(null);
    setForm(s);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isPending || uploading) return;
    setIsModalOpen(false);
    setModalError(null);
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setModalError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    setModalError(null);
    setUploading(true);
    try {
      const url = await uploadMediaFile(file);
      setForm((prev) => ({ ...prev, photoUrl: url }));
    } catch (err) {
      setModalError((err as Error).message || "Photo upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setFeedback({});
    startTransition(async () => {
      const res = await saveStylistAction(form);
      if (!res.ok || !res.data) {
        setModalError(res.error || "Failed to save stylist.");
        return;
      }
      const saved = res.data as StylistItem;
      setStylists((prev) => {
        const exists = prev.some((s) => s.id === saved.id);
        return exists
          ? prev.map((s) => (s.id === saved.id ? saved : s))
          : [...prev, saved];
      });
      setForm(EMPTY_STYLIST);
      setIsModalOpen(false);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  const handleDelete = (id: string) => {
    setFeedback({});
    startTransition(async () => {
      const res = await deleteStylistAction(id);
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
      setStylists((prev) => prev.filter((s) => s.id !== id));
      if (form.id === id) setForm(EMPTY_STYLIST);
      setFeedback({ success: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
            Stylists
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Add or manage stylist profiles. Adding a visible stylist reveals the
            Stylists page in the public navbar and booking dropdown.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-ink shadow-xs transition-colors hover:bg-gold-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Stylist</span>
        </button>
      </div>

      <FeedbackBanner success={feedback.success} error={feedback.error} />

      <AdminModal
        open={isModalOpen}
        title={form.id ? "Edit Stylist" : "Add Stylist Profile"}
        onClose={closeModal}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {modalError && <FeedbackBanner error={modalError} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-ink">
                Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Role (optional)
              </label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g. Senior Stylist"
                className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink">
                Specialty (optional)
              </label>
              <input
                type="text"
                value={form.specialty}
                onChange={(e) =>
                  setForm({ ...form, specialty: e.target.value })
                }
                placeholder="e.g. Haircuts, Smoothing"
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
                Photo (optional · JPG, PNG, WebP)
              </label>
              <div className="mt-1.5 flex flex-col gap-3 rounded-xl border border-beige-border bg-cream/60 p-3 sm:flex-row sm:items-center">
                {form.photoUrl && (
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-beige-border bg-beige">
                    <Image
                      src={form.photoUrl}
                      alt={form.name || "Stylist preview"}
                      fill
                      unoptimized
                      sizes="64px"
                      className="object-cover object-top"
                    />
                  </div>
                )}
                <div className="flex flex-1 flex-col gap-2">
                  <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-beige-border bg-beige px-3.5 py-2 text-xs font-semibold text-ink hover:bg-beige/80">
                    <Upload
                      className="h-4 w-4 text-deep-gold"
                      aria-hidden="true"
                    />
                    <span>{uploading ? "Uploading..." : "Upload Photo"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Optional photo URL"
                    value={form.photoUrl}
                    onChange={(e) =>
                      setForm({ ...form, photoUrl: e.target.value })
                    }
                    className="w-full rounded-lg border border-beige-border bg-cream-card px-3 py-1.5 text-xs text-ink"
                  />
                </div>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-ink">
                Bio (optional)
              </label>
              <textarea
                rows={2}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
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
                <span>
                  Visible on public site (shows Stylists link in navbar)
                </span>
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
                    : "Add Stylist"}
              </span>
            </button>
          </div>
        </form>
      </AdminModal>

      {stylists.length === 0 ? (
        <div className="rounded-2xl border border-beige-border bg-cream-card p-8 text-center text-sm text-ink-muted">
          No stylists added yet. The Stylists link stays hidden from the public
          navbar until at least one visible stylist exists.
        </div>
      ) : (
        <div className="space-y-3">
          {stylists.map((s) => (
            <article
              key={s.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-beige-border bg-cream-card p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3">
                {s.photoUrl && (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-beige-border bg-beige">
                    <Image
                      src={s.photoUrl}
                      alt={s.name}
                      fill
                      unoptimized
                      sizes="56px"
                      className="object-cover object-top"
                    />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-semibold text-ink">
                      {s.name}
                    </h3>
                    {!s.isVisible && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">
                        Hidden
                      </span>
                    )}
                  </div>
                  {(s.role || s.specialty) && (
                    <p className="text-xs font-semibold text-deep-gold">
                      {[s.role, s.specialty].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {s.bio && (
                    <p className="mt-1 text-xs text-ink-muted">{s.bio}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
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
      )}
    </div>
  );
}
