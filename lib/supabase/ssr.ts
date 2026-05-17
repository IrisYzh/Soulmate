// Auth-aware server client — reads/writes Supabase session cookies.
// Use this (not the service-role client) whenever you need the current user's identity.
// Use lib/supabase/server.ts (service role) for privileged DB operations.
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createAuthClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component — session refresh handled by middleware
          }
        },
      },
    }
  )
}

// Convenience: just return the current auth user (or null)
export async function getCurrentUser() {
  const client = await createAuthClient()
  const { data: { user } } = await client.auth.getUser()
  return user
}
