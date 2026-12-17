"use client";

import { useRef, useState } from "react";
import { Play, Pause } from "lucide-react";

interface VideoReelCardProps {
  title: string;
  category: string;
  videoUrl: string;
  posterUrl?: string;
  alt: string;
}

export function VideoReelCard({
  title,
  category,
  videoUrl,
  posterUrl,
  alt,
}: VideoReelCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      el.pause();
      setIsPlaying(false);
    }
  };

  return (
    <article className="group overflow-hidden rounded-2xl border border-beige-border bg-cream-card shadow-xs">
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-warm-black">
        <video
          ref={videoRef}
          src={videoUrl}
          poster={posterUrl}
          preload="none"
          muted
          loop
          playsInline
          aria-label={alt}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="h-full w-full object-cover object-top"
        />

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
          className="absolute inset-0 flex items-center justify-center bg-warm-black/15 transition-colors hover:bg-warm-black/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span
            className={`inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 bg-warm-black/85 text-gold shadow-md transition-transform duration-200 ${
              isPlaying ? "opacity-0 group-hover:opacity-100" : "group-hover:scale-105"
            }`}
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
            )}
          </span>
        </button>

        <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-gold/30 bg-warm-black/85 px-2.5 py-1 text-[11px] font-semibold text-gold">
          {category}
        </span>
      </div>
      <div className="px-4 py-3.5">
        <h3 className="font-display text-sm font-semibold text-ink sm:text-base">
          {title}
        </h3>
      </div>
    </article>
  );
}
