import Link from "next/link";

interface BrandMarkProps {
  variant?: "light" | "dark";
  showSubtitle?: boolean;
  className?: string;
}

export function HexagonMotif({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <polygon
        points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="18" cy="3" r="1.8" fill="var(--hc-gold)" />
      <circle cx="31" cy="25.5" r="1.8" fill="var(--hc-gold)" />
      <circle cx="5" cy="25.5" r="1.8" fill="var(--hc-gold)" />
      <line
        x1="18"
        y1="10"
        x2="24.5"
        y2="13.8"
        stroke="var(--hc-gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <line
        x1="11.5"
        y1="22.2"
        x2="18"
        y2="26"
        stroke="var(--hc-gold)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BrandMark({
  variant = "light",
  showSubtitle = false,
  className = "",
}: BrandMarkProps) {
  const textColor = variant === "light" ? "text-cream" : "text-ink";
  const subColor = variant === "light" ? "text-gold" : "text-deep-gold";
  const iconColor = variant === "light" ? "text-cream/90" : "text-warm-black";

  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${className}`}
      aria-label="Hair Chemistry – Unisex Family Salon Home"
    >
      <HexagonMotif
        className={`h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-105 ${iconColor}`}
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-semibold tracking-tight sm:text-xl ${textColor}`}
        >
          Hair Chemistry
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${subColor}`}
          >
            Unisex Family Salon
          </span>
        )}
      </span>
    </Link>
  );
}
