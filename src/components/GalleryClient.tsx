"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { GalleryItem } from "@/lib/types";

interface GalleryClientProps {
  items: GalleryItem[];
}

type FilterOption = "All" | "Men" | "Women" | "Bridal & Occasion" | "Videos";

const FILTERS: FilterOption[] = [
  "All",
  "Men",
  "Women",
  "Bridal & Occasion",
  "Videos",
];

export function GalleryClient({ items }: GalleryClientProps) {
  const [filter, setFilter] = useState<FilterOption>("All");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const filtered = items.filter((item) => {
    if (filter === "All") return true;
    if (filter === "Videos") return item.mediaType === "video";
    return item.category === filter;
  });

  const activeItem =
    activeIndex !== null && filtered[activeIndex] ? filtered[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, filtered.length]);

  return (
    <div>
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Filter gallery items"
      >
        {FILTERS.map((option) => {
          const active = filter === option;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(option);
                setActiveIndex(null);
              }}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-black ${
                active
                  ? "bg-warm-black text-gold shadow-xs"
                  : "border border-beige-border bg-beige/70 text-ink hover:bg-beige"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-beige-border bg-beige/60 p-8 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            No items in this view yet
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => (
            <article
              key={item.id}
              className="group overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs transition-shadow hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-black"
                aria-label={`Open ${item.title}`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-beige/60 ${
                    item.aspect === "square" ? "aspect-square" : "aspect-[3/4]"
                  }`}
                >
                  {item.mediaType === "video" ? (
                    <>
                      <video
                        src={item.mediaUrl}
                        poster={item.posterUrl}
                        preload="none"
                        muted
                        playsInline
                        aria-label={item.alt}
                        className="h-full w-full object-cover object-top"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-warm-black/15 transition-colors group-hover:bg-warm-black/25">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 bg-warm-black/85 text-gold shadow-md transition-transform group-hover:scale-105">
                          <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
                        </span>
                      </span>
                    </>
                  ) : (
                    <Image
                      src={item.mediaUrl}
                      alt={item.alt}
                      fill
                      unoptimized={item.mediaUrl.startsWith("/uploads/")}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                  <span className="absolute left-3 top-3 rounded-full border border-gold/30 bg-warm-black/85 px-2.5 py-1 text-xs font-semibold text-gold">
                    {item.mediaType === "video"
                      ? `Video · ${item.category}`
                      : item.category}
                  </span>
                </div>
                <div className="px-4 py-3.5">
                  <h2 className="font-display text-base font-semibold text-ink">
                    {item.title}
                  </h2>
                </div>
              </button>
            </article>
          ))}
        </div>
      )}

      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-warm-black/92 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gold/30 bg-warm-black-soft text-cream shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-cream/10 px-4 py-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                  {activeItem.category}
                </p>
                <h3 className="font-display text-base font-semibold text-cream sm:text-lg">
                  {activeItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-cream/20 text-cream hover:bg-cream/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex min-h-[300px] flex-1 items-center justify-center bg-warm-black p-3 sm:p-5">
              {activeItem.mediaType === "video" ? (
                <video
                  key={activeItem.id}
                  src={activeItem.mediaUrl}
                  poster={activeItem.posterUrl}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="max-h-[70vh] w-auto max-w-full rounded-lg"
                />
              ) : (
                <div className="relative h-[68vh] w-full">
                  <Image
                    src={activeItem.mediaUrl}
                    alt={activeItem.alt}
                    fill
                    unoptimized={activeItem.mediaUrl.startsWith("/uploads/")}
                    sizes="(max-width: 768px) 95vw, 720px"
                    className="object-contain"
                  />
                </div>
              )}

              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (activeIndex - 1 + filtered.length) % filtered.length
                      )
                    }
                    aria-label="Previous item"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-gold/40 bg-warm-black/85 p-2 text-gold hover:bg-warm-black"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex + 1) % filtered.length)
                    }
                    aria-label="Next item"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-gold/40 bg-warm-black/85 p-2 text-gold hover:bg-warm-black"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
