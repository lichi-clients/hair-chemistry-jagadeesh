"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";

interface FeedbackBannerProps {
  success?: string | null;
  error?: string | null;
}

export function FeedbackBanner({ success, error }: FeedbackBannerProps) {
  if (!success && !error) return null;

  if (error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
      >
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-gold/50 bg-beige px-4 py-3 text-sm font-medium text-ink"
    >
      <CheckCircle2
        className="mt-0.5 h-4 w-4 shrink-0 text-deep-gold"
        aria-hidden="true"
      />
      <span>{success}</span>
    </div>
  );
}
