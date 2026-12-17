import { getDataRepository } from "@/lib/data";
import { SettingsManager } from "@/components/admin/SettingsManager";

export default async function AdminSettingsPage() {
  const settings = await getDataRepository().getSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Update phone, opening hours, Instagram visibility, booking time slots,
          and homepage text.
        </p>
      </div>

      <SettingsManager initialSettings={settings} />
    </div>
  );
}
