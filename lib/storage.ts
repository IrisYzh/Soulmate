// Server-only Supabase Storage helpers.
//
// BUG-09 fix: previously, every site that called `supabase.storage.from(...)
// .createSignedUrl(path, ttl)` destructured only `{ data }` and silently
// discarded `error`. If the bucket was missing or the path was wrong, the
// photo just disappeared with zero diagnostic output. These helpers always
// log the error before returning null so misconfigurations are visible in
// server logs.

import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"

export type PhotoBucket = "face-photos" | "space-photos"

/**
 * Create a short-lived signed GET URL for an object in a private bucket.
 * Returns null on failure (after logging the error) so callers can fall back
 * to a placeholder without having to handle the SupabaseError shape.
 */
export async function signedPhotoUrl(
  supabase: SupabaseClient,
  bucket: PhotoBucket,
  path: string,
  ttlSeconds = 3600,
  context = ""
): Promise<string | null> {
  if (!path) return null
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, ttlSeconds)
  if (error) {
    const tag = context ? ` (${context})` : ""
    console.error(`[storage] ${bucket} signed URL failed for "${path}"${tag}:`, error)
    return null
  }
  return data?.signedUrl ?? null
}
