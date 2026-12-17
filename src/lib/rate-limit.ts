import { getDataMode } from "@/lib/data/mode";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

interface Bucket {
  timestamps: number[];
}

const buckets = new Map<string, Bucket>();

function checkInMemoryRateLimit(
  key: string,
  maxRequests = 5,
  windowMs = 10 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = buckets.get(key) ?? { timestamps: [] };
  const recent = existing.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, { timestamps: recent });
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });

  if (buckets.size > 500) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSec: 0 };
}

export async function checkBookingRateLimit(
  key: string,
  maxRequests = 5,
  windowSeconds = 600
): Promise<{ allowed: boolean; retryAfterSec: number }> {
  if (getDataMode() === "supabase") {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin.rpc("check_booking_rate_limit", {
      p_key: key,
      p_max: maxRequests,
      p_window_seconds: windowSeconds,
    });

    if (!error && Array.isArray(data) && data[0]) {
      return {
        allowed: Boolean(data[0].allowed),
        retryAfterSec: Number(data[0].retry_after_sec ?? 0),
      };
    }
    if (!error && data && typeof data === "object" && "allowed" in data) {
      const row = data as { allowed: boolean; retry_after_sec?: number };
      return {
        allowed: Boolean(row.allowed),
        retryAfterSec: Number(row.retry_after_sec ?? 0),
      };
    }
  }

  return checkInMemoryRateLimit(key, maxRequests, windowSeconds * 1000);
}
