import { getDataRepository } from "@/lib/data";
import { StylistsManager } from "@/components/admin/StylistsManager";

export default async function AdminStylistsPage() {
  const stylists = await getDataRepository().getStylists(true);

  return <StylistsManager initialStylists={stylists} />;
}
