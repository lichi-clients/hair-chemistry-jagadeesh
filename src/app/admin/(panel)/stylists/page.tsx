import { getDataRepository } from "@/lib/data";
import { StylistsManager } from "@/components/admin/StylistsManager";

export default async function AdminStylistsPage() {
  const stylists = await getDataRepository().getStylists(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Stylists
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add or manage stylist profiles. Adding a visible stylist reveals the
          Stylists page in the public navbar and booking dropdown.
        </p>
      </div>

      <StylistsManager initialStylists={stylists} />
    </div>
  );
}
