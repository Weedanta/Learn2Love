import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Anonymous, cookie-free Supabase client for public reads. Because it never
 * touches the request, its results can be cached and shared across visitors.
 */
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
