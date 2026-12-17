"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const STORAGE_BUCKET = "salon-media";

export async function uploadMediaFile(file: File): Promise<string> {
  const prepRes = await fetch("/api/admin/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      size: file.size,
    }),
  });

  const prepJson = (await prepRes.json()) as {
    mode?: "local" | "supabase";
    path?: string;
    token?: string;
    publicUrl?: string;
    error?: string;
  };

  if (!prepRes.ok) {
    throw new Error(prepJson.error || "Upload preparation failed.");
  }

  if (prepJson.mode === "supabase") {
    if (!prepJson.path || !prepJson.token || !prepJson.publicUrl) {
      throw new Error("Incomplete signed upload payload from server.");
    }
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .uploadToSignedUrl(prepJson.path, prepJson.token, file, {
        contentType: file.type,
      });

    if (error) {
      throw new Error(error.message || "Direct Storage upload failed.");
    }
    return prepJson.publicUrl;
  }

  // Local dev mode upload to /public/uploads
  const fd = new FormData();
  fd.append("file", file);
  const localRes = await fetch("/api/admin/upload", {
    method: "POST",
    body: fd,
  });
  const localJson = (await localRes.json()) as { url?: string; error?: string };
  if (!localRes.ok || !localJson.url) {
    throw new Error(localJson.error || "Local upload failed.");
  }
  return localJson.url;
}
