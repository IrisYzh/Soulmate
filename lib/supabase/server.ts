// Server-side Supabase client — for use inside app/api/* routes ONLY.
// Uses the service role key which bypasses Row Level Security.
// NEVER import this file in Client Components or pages.
import { createClient } from "@supabase/supabase-js"

export function createServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}
