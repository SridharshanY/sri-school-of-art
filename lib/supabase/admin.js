import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig, getSupabaseSecretKey } from "@/lib/supabase/config";

export function createAdminClient() {
  const { url } = getSupabaseConfig();
  return createClient(url, getSupabaseSecretKey(), {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}
