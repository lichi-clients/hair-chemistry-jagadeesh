import crypto from "crypto";
import { cookies } from "next/headers";
import { getDataMode } from "@/lib/data/mode";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export const ADMIN_COOKIE_NAME = "hc_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSigningSecret(): string | null {
  const secret = process.env.AUTH_SECRET?.trim();
  return secret && secret.length > 0 ? secret : null;
}

function sha256Equal(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export interface AdminSession {
  email: string;
  mode: "local" | "supabase";
}

function signToken(
  payload: { email: string; exp: number },
  secret: string
): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

function verifyToken(token: string): { email: string; exp: number } | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest("base64url");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as { email?: string; exp?: number };
    if (!parsed.email || !parsed.exp || Date.now() > parsed.exp) {
      return null;
    }
    return { email: parsed.email, exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function isAllowListedSupabaseAdmin(
  userId: string,
  email: string | undefined
): Promise<boolean> {
  const admin = createSupabaseAdminClient();
  const cleanEmail = email?.trim().toLowerCase() ?? "";

  const { data: byUserId } = await admin
    .from("admin_users")
    .select("id, is_active")
    .eq("user_id", userId)
    .maybeSingle();

  if (byUserId) {
    return Boolean(byUserId.is_active);
  }

  if (!cleanEmail) return false;

  const { data: byEmail } = await admin
    .from("admin_users")
    .select("id, user_id, is_active")
    .ilike("email", cleanEmail)
    .maybeSingle();

  if (!byEmail || !byEmail.is_active) {
    return false;
  }

  if (!byEmail.user_id) {
    await admin
      .from("admin_users")
      .update({ user_id: userId })
      .eq("id", byEmail.id);
  }

  return true;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const mode = getDataMode();
  if (mode === "locked") {
    return null;
  }

  if (mode === "local") {
    const store = await cookies();
    const token = store.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;
    const payload = verifyToken(token);
    if (!payload) return null;
    const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (!configuredEmail || payload.email.toLowerCase() !== configuredEmail) {
      return null;
    }
    return { email: payload.email, mode: "local" };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const allowed = await isAllowListedSupabaseAdmin(user.id, user.email);
  if (!allowed) {
    return null;
  }

  return { email: user.email || "admin", mode: "supabase" };
}

export async function requireAdminSession(): Promise<AdminSession> {
  const mode = getDataMode();
  if (mode === "locked") {
    throw new Error("Admin panel is locked in production without Supabase.");
  }
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized. Please sign in as an admin.");
  }
  return session;
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const mode = getDataMode();
  if (mode === "locked") {
    return {
      ok: false,
      error: "Admin login is disabled in production without Supabase.",
    };
  }

  if (mode === "supabase") {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return { ok: false, error: error?.message || "Invalid email or password." };
    }

    const allowed = await isAllowListedSupabaseAdmin(
      data.user.id,
      data.user.email
    );
    if (!allowed) {
      await supabase.auth.signOut();
      return {
        ok: false,
        error: "This account is not allow-listed as a salon admin.",
      };
    }

    return { ok: true };
  }

  // Local development mode
  const secret = getSigningSecret();
  if (!secret) {
    return {
      ok: false,
      error:
        "AUTH_SECRET is not set in .env.local. Add a secret and restart the dev server.",
    };
  }

  const expectedEmail = process.env.ADMIN_EMAIL?.trim();
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    return {
      ok: false,
      error:
        "ADMIN_EMAIL and ADMIN_PASSWORD are not set in .env.local. Add them and restart the dev server.",
    };
  }

  const emailMatches = sha256Equal(
    email.trim().toLowerCase(),
    expectedEmail.toLowerCase()
  );
  const passwordMatches = sha256Equal(password, expectedPassword);

  if (!emailMatches || !passwordMatches) {
    return { ok: false, error: "Invalid email or password." };
  }

  const token = signToken(
    {
      email: expectedEmail,
      exp: Date.now() + SESSION_TTL_MS,
    },
    secret
  );

  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: false, // local mode runs strictly in development
    maxAge: SESSION_TTL_MS / 1000,
  });

  return { ok: true };
}

export async function logoutAdmin(): Promise<void> {
  const mode = getDataMode();
  if (mode === "supabase") {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const store = await cookies();
  store.delete(ADMIN_COOKIE_NAME);
}
