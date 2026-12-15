import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://tlsayvwmcqnmdoairbeb.supabase.co";

/**
 * Service-role client for private storage writes. Returns null when the
 * server secret is unset so callers fail closed instead of using the anon key.
 */
export function trySupabaseAdmin(): SupabaseClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key) return null;
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
