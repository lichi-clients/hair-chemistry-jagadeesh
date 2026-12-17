import crypto from "crypto";
import path from "path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { getDataMode } from "@/lib/data/mode";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
]);

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB
const STORAGE_BUCKET = "salon-media";

const requestSchema = z.object({
  filename: z.string().trim().min(1).max(160),
  contentType: z.string().trim().min(1),
  size: z.number().int().positive().max(MAX_BYTES),
});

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid file metadata or file exceeds 25 MB limit." },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.has(parsed.data.contentType)) {
    return NextResponse.json(
      {
        error:
          "Unsupported file type. Allowed: JPG, PNG, WebP, MP4, and WebM.",
      },
      { status: 400 }
    );
  }

  if (mode === "local") {
    return NextResponse.json({ mode: "local" });
  }

  const ext = path.extname(parsed.data.filename).toLowerCase() || ".bin";
  const objectPath = `uploads/${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;

  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage
    .from(STORAGE_BUCKET)
    .createSignedUploadUrl(objectPath);

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message || "Failed to generate signed upload URL." },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = admin.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath);

  return NextResponse.json({
    mode: "supabase",
    path: objectPath,
    token: data.token,
    signedUrl: data.signedUrl,
    publicUrl,
  });
}
