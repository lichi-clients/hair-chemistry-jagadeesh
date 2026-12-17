import { getDataRepository } from "@/lib/data";
import { ServicesManager } from "@/components/admin/ServicesManager";

export default async function AdminServicesPage() {
  const services = await getDataRepository().getServices(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Services
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Add, edit, price, show/hide, or remove services shown on the public
          site.
        </p>
      </div>

      <ServicesManager initialServices={services} />
    </div>
  );
}
