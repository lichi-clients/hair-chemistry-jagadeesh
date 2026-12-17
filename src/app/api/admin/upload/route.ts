import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getDataMode } from "@/lib/data/mode";
import { saveLocalUpload } from "@/lib/data/local";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
]);

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request: Request) {
  try {
    await requireAdminSession();
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || "Unauthorized" },
      { status: 401 }
    );
  }

  const mode = getDataMode();
  if (mode === "locked") {
    return NextResponse.json(
      { error: "Uploads are disabled until Supabase is configured." },
      { status: 403 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Please select a valid photo or video file." },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      {
        error:
          "Unsupported file type. Allowed: JPG, PNG, WebP, MP4, and WebM.",
      },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 25 MB upload limit." },
      { status: 400 }
    );
  }

  if (mode === "local") {
    const url = await saveLocalUpload(file);
    return NextResponse.json({ url });
  }

  return NextResponse.json(
    { error: "Supabase Storage upload will be enabled in Phase 4." },
    { status: 501 }
  );
}
