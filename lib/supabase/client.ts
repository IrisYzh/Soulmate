// Browser-side Supabase client factory — safe for use in Client Components.
// Call createBrowserClient() inside component functions, not at module level,
// so the client is only instantiated at runtime (avoids build-time env var errors).
import { createClient } from "@supabase/supabase-js"

export function createBrowserClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
