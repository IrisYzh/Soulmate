// Browser-side Supabase client — for use in Client Components only.
// Uses @supabase/ssr so that auth session cookies are handled correctly.
import { createBrowserClient as createSSRBrowserClient } from "@supabase/ssr"

export function createBrowserClient() {
  return createSSRBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
