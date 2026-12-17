import { getDataRepository } from "@/lib/data";
import { GalleryManager } from "@/components/admin/GalleryManager";

export default async function AdminGalleryPage() {
  const items = await getDataRepository().getGallery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          Gallery
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Upload photos or videos, categorize, reorder, or remove gallery items.
        </p>
      </div>

      <GalleryManager initialItems={items} />
    </div>
  );
}
