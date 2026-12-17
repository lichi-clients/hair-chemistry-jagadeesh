import { getDataRepository } from "@/lib/data";
import { OffersManager } from "@/components/admin/OffersManager";

export default async function AdminOffersPage() {
  const offers = await getDataRepository().getOffers(true);

  return <OffersManager initialOffers={offers} />;
}
