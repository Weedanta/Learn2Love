import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// NOTE: Next.js 16 renamed `middleware.ts` to `proxy.ts`. This file replaces
// the old middleware convention - see node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only the admin area has a session to refresh and guard. Public pages skip
// this entirely, so visitors never wait on an auth check.
export const config = {
  matcher: ["/admin/:path*"],
};
