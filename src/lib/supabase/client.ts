// Supabase browser client (client-side only).
//
// Uses ONLY the public env vars — NEXT_PUBLIC_SUPABASE_URL and
// NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. The publishable key is a public
// client key, safe to ship in the browser; it is NOT a secret.
// No secret/service-role key is ever used here. If the vars are missing
// (e.g. a deploy without Supabase configured), this returns null and the
// UI falls back to the owner login / a "not configured" message.
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let cached: SupabaseClient | null = null;
let cachedMissing = false;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (cached) return cached;
  if (cachedMissing) return null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    cachedMissing = true;
    return null;
  }
  cached = createBrowserClient(url, key);
  return cached;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseBrowserClient() !== null;
}
