export type DataMode = "supabase" | "local" | "locked";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() &&
      process.env.SUPABASE_SECRET_KEY?.trim()
  );
}

export function getDataMode(): DataMode {
  if (isSupabaseConfigured()) {
    return "supabase";
  }
  if (process.env.NODE_ENV !== "production") {
    return "local";
  }
  return "locked";
}

export function isAdminLocked(): boolean {
  return getDataMode() === "locked";
}
