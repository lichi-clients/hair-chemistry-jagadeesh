import { getDataRepository } from "@/lib/data";
import { ServicesManager } from "@/components/admin/ServicesManager";

export default async function AdminServicesPage() {
  const services = await getDataRepository().getServices(true);

  return <ServicesManager initialServices={services} />;
}
