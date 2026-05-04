import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { createServerClient } from "@/lib/supabase/server"
import type { UserProfile } from "@/lib/types"

export const revalidate = 0

export default async function MePage() {
  const cookieStore = await cookies()
  const userId = cookieStore.get("soulmate_uid")?.value

  if (!userId) redirect("/upload")

  const supabase = createServerClient()

  const { data: user, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .eq("is_confirmed", true)
    .single<UserProfile>()

  if (error || !user) redirect("/upload")

  const [faceResult, spaceResult] = await Promise.all([
    supabase.storage.from("face-photos").createSignedUrl(user.face_photo_url, 3600),
    supabase.storage.from("space-photos").createSignedUrl(user.space_photo_url, 3600),
  ])

  const facePhotoUrl = faceResult.data?.signedUrl ?? null
  const spacePhotoUrl = spaceResult.data?.signedUrl ?? null

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="w-full max-w-md mx-auto space-y-8">

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Your Profile</h1>
          <p className="text-gray-400 text-sm mt-1">This is how others see you.</p>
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

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Link
            href={`/group?userId=${userId}`}
            className="block w-full text-center py-3 bg-gray-900 text-white rounded-xl font-medium text-sm hover:bg-gray-700 transition-colors"
          >
            Find My Group →
          </Link>
          <Link
            href="/upload"
            className="block w-full text-center py-3 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors"
          >
            Regenerate Profile
          </Link>
        </div>

      </div>
    </main>
  )
}

function PhotoPlaceholder({ label }: { label: string }) {
  return (
    <div className="rounded-2xl bg-gray-100 h-52 flex items-center justify-center text-gray-300 text-sm">
      {label}
    </div>
  )
}
