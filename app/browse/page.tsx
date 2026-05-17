import { createServerClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import Image from "next/image"
import Link from "next/link"
import type { UserProfile } from "@/lib/types"

export const revalidate = 0

export default async function BrowsePage() {
  const currentUser = await getCurrentUser()

  const supabase = createServerClient()

  let query = supabase
    .from("users")
    .select("*")
    .eq("is_confirmed", true)
    .order("created_at", { ascending: true })

  if (currentUser) {
    query = query.neq("id", currentUser.id)
  }

  const { data, error } = await query

  if (error) {
    console.error("[browse] Supabase error:", error)
  }

  const users = (data ?? []) as UserProfile[]

  // Generate signed face photo URLs for all users in parallel
  const usersWithUrls = await Promise.all(
    users.map(async (user) => {
      const { data: urlData } = await supabase.storage
        .from("face-photos")
        .createSignedUrl(user.face_photo_url, 3600)
      return { ...user, signedFaceUrl: urlData?.signedUrl ?? null }
    })
  )

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="max-w-4xl mx-auto">

        <div className="mb-8">
          <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">
            ← Home
          </Link>
          <h1 className="text-2xl font-semibold text-gray-900 mt-4">Browse Profiles</h1>
          <p className="text-gray-500 text-sm mt-1">
            {usersWithUrls.length > 0
              ? `${usersWithUrls.length} people looking for their vibe.`
              : "No profiles yet."}
          </p>
        </div>

        {usersWithUrls.length === 0 ? (
          <div className="text-center py-24 space-y-3">
            <p className="text-gray-400">No profiles yet — be the first.</p>
            <Link
              href="/upload"
              className="inline-block text-sm text-gray-900 underline underline-offset-4"
            >
              Upload your photos →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {usersWithUrls.map((user) => (
              <ProfileCard
                key={user.id}
                user={user}
                signedFaceUrl={user.signedFaceUrl}
              />
            ))}
          </div>
        )}

      </div>
    </main>
  )
}

function resolveDisplayName(user: UserProfile): string {
  if (user.display_name) return user.display_name
  if (user.face_photo_url.startsWith("demo/")) {
    const match = user.face_photo_url.match(/^demo\/([^-]+)-face/)
    if (match) return match[1].charAt(0).toUpperCase() + match[1].slice(1)
  }
  return `User ${user.id.slice(0, 6)}`
}

function ProfileCard({
  user,
  signedFaceUrl,
}: {
  user: UserProfile
  signedFaceUrl: string | null
}) {
  const displayName = resolveDisplayName(user)

  return (
    <Link
      href={`/profile?id=${user.id}`}
      className="group block bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="relative h-52 bg-gray-100">
        {signedFaceUrl ? (
          <Image
            src={signedFaceUrl}
            alt="Profile photo"
            fill
            className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-gray-300 text-sm">
            No photo
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <p className="font-medium text-gray-900 text-sm">{displayName}</p>
        <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
          {user.ai_profile}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {user.lifestyle_tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 bg-gray-900 text-white rounded-full text-xs capitalize"
            >
              {tag}
            </span>
          ))}
          {user.custom_tags?.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded-full text-xs capitalize"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  )
}
