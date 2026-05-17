// /profile page — two modes:
//
// Confirmation mode: ?facePhotoPath=...&spacePhotoPath=...
//   Called right after photo upload. Shows the AI-generated profile for the user to confirm.
//
// View mode: ?id=<uuid>
//   Shows another user's profile from the browse page.
//   Displays their name and hides the "Find My Group" button.

import { redirect } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { createServerClient } from "@/lib/supabase/server"
import ConfirmProfileClient from "./ConfirmProfileClient"
import type { UserProfile } from "@/lib/types"

interface SearchParams {
  facePhotoPath?: string
  spacePhotoPath?: string
  id?: string
}

function getDisplayName(user: UserProfile): string {
  if (user.display_name) return user.display_name
  // Seed users have paths like "demo/alex-face.jpg"
  if (user.face_photo_url.startsWith("demo/")) {
    const match = user.face_photo_url.match(/^demo\/([^-]+)-face/)
    if (match) return match[1].charAt(0).toUpperCase() + match[1].slice(1)
  }
  return `User ${user.id.slice(0, 6)}`
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const { facePhotoPath, spacePhotoPath, id } = await searchParams

  // ── Confirmation mode ──────────────────────────────────────
  if (facePhotoPath && spacePhotoPath) {
    return (
      <main className="min-h-screen px-6 py-12">
        <div className="w-full max-w-md mx-auto">
          <a
            href="/upload"
            className="text-sm text-gray-400 hover:text-gray-600 mb-8 inline-block"
          >
            ← Back
          </a>
          <h1 className="text-2xl font-semibold text-gray-900 mb-1">Your AI Profile</h1>
          <p className="text-gray-500 text-sm mb-8">
            Here&apos;s what we see. Confirm to save and find your group.
          </p>
          <ConfirmProfileClient
            facePhotoPath={facePhotoPath}
            spacePhotoPath={spacePhotoPath}
          />
        </div>
      </main>
    )
  }

  // ── View mode (other user's profile) ──────────────────────
  if (id) {
    const supabase = createServerClient()

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .eq("is_confirmed", true)
      .single<UserProfile>()

    if (error || !user) redirect("/browse")

    const [faceResult, spaceResult] = await Promise.all([
      supabase.storage.from("face-photos").createSignedUrl(user.face_photo_url, 3600),
      supabase.storage.from("space-photos").createSignedUrl(user.space_photo_url, 3600),
    ])

    const facePhotoUrl = faceResult.data?.signedUrl ?? null
    const spacePhotoUrl = spaceResult.data?.signedUrl ?? null
    const displayName = getDisplayName(user)

    return (
      <main className="min-h-screen px-6 py-12">
        <div className="w-full max-w-md mx-auto space-y-8">

          {/* Nav */}
          <div className="flex items-center justify-between">
            <Link href="/browse" className="text-sm text-gray-400 hover:text-gray-600">
              ← Browse
            </Link>
          </div>

          {/* Heading */}
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{displayName}</h1>
            <p className="text-gray-400 text-sm mt-1">Soulmate AI profile</p>
          </div>

          {/* Photos */}
          <div className="grid grid-cols-2 gap-3">
            {facePhotoUrl ? (
              <div className="relative rounded-2xl overflow-hidden h-52">
                <Image src={facePhotoUrl} alt="Face photo" fill className="object-cover" />
              </div>
            ) : (
              <PhotoPlaceholder label="Face photo" />
            )}
            {spacePhotoUrl ? (
              <div className="relative rounded-2xl overflow-hidden h-52">
                <Image src={spacePhotoUrl} alt="Space photo" fill className="object-cover" />
              </div>
            ) : (
              <PhotoPlaceholder label="Space photo" />
            )}
          </div>

          {/* AI Profile */}
          <div className="bg-gray-50 rounded-2xl p-5">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">AI Profile</p>
            <p className="text-gray-800 leading-relaxed text-[15px]">{user.ai_profile}</p>
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Lifestyle</p>
              <div className="flex flex-wrap gap-2">
                {user.lifestyle_tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 bg-gray-900 text-white rounded-full text-sm capitalize"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            {user.custom_tags?.length > 0 && (
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Just me</p>
                <div className="flex flex-wrap gap-2">
                  {user.custom_tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 bg-amber-100 text-amber-800 rounded-full text-sm capitalize"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </main>
    )
  }

  redirect("/browse")
}

function PhotoPlaceholder({ label }: { label: string }) {
  return (
    <div className="rounded-2xl bg-gray-100 h-52 flex items-center justify-center text-gray-300 text-sm">
      {label}
    </div>
  )
}
