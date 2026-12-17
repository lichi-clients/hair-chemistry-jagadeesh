import { getDataRepository } from "@/lib/data";
import { OffersManager } from "@/components/admin/OffersManager";

export default async function AdminOffersPage() {
  const offers = await getDataRepository().getOffers(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Offers
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Create and manage promotional packages shown on the Offers page.
        </p>
      </div>

      <OffersManager initialOffers={offers} />
    </div>
  );
}
