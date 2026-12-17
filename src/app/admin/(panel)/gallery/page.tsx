import { getDataRepository } from "@/lib/data";
import { GalleryManager } from "@/components/admin/GalleryManager";

export default async function AdminGalleryPage() {
  const items = await getDataRepository().getGallery();

  return <GalleryManager initialItems={items} />;
}
