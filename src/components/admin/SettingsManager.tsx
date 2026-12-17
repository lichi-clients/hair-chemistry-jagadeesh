"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { updateSettingsAction } from "@/app/admin/actions";
import { FeedbackBanner } from "./FeedbackBanner";

interface SettingsManagerProps {
  initialSettings: SiteSettings;
}

export function SettingsManager({ initialSettings }: SettingsManagerProps) {
  const router = useRouter();
  const [phoneDisplay, setPhoneDisplay] = useState(initialSettings.phoneDisplay);
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialSettings.whatsappNumber
  );
  const [hours, setHours] = useState(initialSettings.hours);
  const [instagramEnabled, setInstagramEnabled] = useState(
    initialSettings.instagramEnabled
  );
  const [instagramHandle, setInstagramHandle] = useState(
    initialSettings.instagramHandle
  );
  const [timeSlotsRaw, setTimeSlotsRaw] = useState(
    initialSettings.timeSlots.join(", ")
  );
  const [heroTitle, setHeroTitle] = useState(initialSettings.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(initialSettings.heroSubtitle);
  const [aboutTeaser, setAboutTeaser] = useState(initialSettings.aboutTeaser);
  const [feedback, setFeedback] = useState<{
    success?: string;
    error?: string;
  }>({});
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({});
    startTransition(async () => {
      const res = await updateSettingsAction({
        phoneDisplay,
        whatsappNumber,
        hours,
        instagramEnabled,
        instagramHandle,
        timeSlotsRaw,
        heroTitle,
        heroSubtitle,
        aboutTeaser,
      });
      if (!res.ok) {
        setFeedback({ error: res.error });
        return;
      }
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
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-ink">
              Display Phone Number *
            </label>
            <input
              type="text"
              required
              value={phoneDisplay}
              onChange={(e) => setPhoneDisplay(e.target.value)}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              WhatsApp Number (country code + digits) *
            </label>
            <input
              type="text"
              required
              value={whatsappNumber}
              onChange={(e) =>
                setWhatsappNumber(e.target.value.replace(/\D/g, ""))
              }
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 font-mono text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink">
              Opening Hours (leave blank to keep hidden on public site)
            </label>
            <input
              type="text"
              placeholder="e.g. Daily 9:30 AM – 9:00 PM"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink">
              Instagram Handle
            </label>
            <input
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={instagramEnabled}
                onChange={(e) => setInstagramEnabled(e.target.checked)}
                className="h-4 w-4 rounded accent-warm-black"
              />
              <span>Show Instagram link in footer</span>
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink">
              Booking Time Slots (comma-separated) *
            </label>
            <input
              type="text"
              required
              value={timeSlotsRaw}
              onChange={(e) => setTimeSlotsRaw(e.target.value)}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="border-t border-beige-border pt-4 sm:col-span-2">
            <h2 className="font-display text-base font-semibold text-ink">
              Homepage Copy
            </h2>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink">
              Hero Headline *
            </label>
            <input
              type="text"
              required
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink">
              Hero Subtitle *
            </label>
            <textarea
              rows={2}
              required
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-ink">
              About Teaser Text *
            </label>
            <textarea
              rows={2}
              required
              value={aboutTeaser}
              onChange={(e) => setAboutTeaser(e.target.value)}
              className="mt-1 w-full rounded-lg border border-beige-border bg-cream px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-bold text-ink hover:bg-gold-hover disabled:opacity-60"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{isPending ? "Saving..." : "Save Settings"}</span>
        </button>
      </form>
    </div>
  );
}
