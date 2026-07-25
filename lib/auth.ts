import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Defense-in-depth auth check for the admin area. proxy.ts already redirects
 * unauthenticated visitors away from /admin, but Server Actions can be
 * invoked directly (bypassing proxy), so every mutation re-checks here too.
 */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser() {
  const user = await getUser();

  if (!user) {
    redirect("/admin/login");
  }

  return user;
}

