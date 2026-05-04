import { cookies } from "next/headers"
import { createServerClient } from "@/lib/supabase/server"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import type { UserProfile, LifestyleTag } from "@/lib/types"

export const revalidate = 0

const SCENE_MAP: Record<LifestyleTag, { name: string; description: string }> = {
  artistic: {
    name: "Henry Art Gallery, UW",
    description: "Browse contemporary art together and see who can spin the wildest interpretation.",
  },
  minimalist: {
    name: "Victrola Coffee Roasters",
    description: "Share a perfectly crafted pour-over in a calm, uncluttered space.",
  },
  outdoorsy: {
    name: "Tiger Mountain Trail, Issaquah",
    description: "Hit the trail together and see who spots the first wildflower.",
  },
  cozy: {
    name: "Ada's Technical Books & Cafe",
    description: "Pick a book each other might love over a warm drink in a cozy nook.",
  },
  social: {
    name: "Optimism Brewing Co.",
    description: "Grab a flight of craft beers and let the conversation flow naturally.",
  },
  intellectual: {
    name: "Elliott Bay Book Company",
    description: "Wander the stacks and trade book recommendations all afternoon.",
  },
  adventurous: {
    name: "REI Flagship, Seattle",
    description: "Plan your next adventure together surrounded by gear and big ideas.",
  },
  homebody: {
    name: "Volunteer Park Conservatory",
    description: "Slow-walk through lush greenhouses and enjoy the quiet beauty.",
  },
  foodie: {
    name: "Pike Place Market",
    description: "Taste your way through Seattle's freshest flavors and hidden vendors.",
  },
  fitness: {
    name: "Green Lake Park",
    description: "Lap the lake, stop for coffee, and see who's still breathing easy.",
  },
  "music-lover": {
    name: "Neumos, Capitol Hill",
    description: "Catch a live set and bond over the shared energy of live music.",
  },
  "pet-parent": {
    name: "Magnuson Dog Park",
    description: "Let your dogs make friends while you do the same.",
  },
  "night-owl": {
    name: "Rumba, Downtown Seattle",
    description: "Dance the night away with good drinks and even better company.",
  },
  "early-bird": {
    name: "Storyville Coffee, Pike Place",
    description: "Start the day right with sunrise views over the water and great coffee.",
  },
  traveler: {
    name: "Museum of Pop Culture (MoPOP)",
    description: "Explore art, culture, and adventure through one of Seattle's most eclectic museums.",
  },
}

export default async function GroupPage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>
}) {
  // Resolve userId from URL param OR the browser's cookie
  const { userId: userIdParam } = await searchParams
  const cookieStore = await cookies()
  const userId = userIdParam ?? cookieStore.get("soulmate_uid")?.value

  if (!userId) redirect("/upload")

  const supabase = createServerClient()

  const { data: currentUser, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .eq("is_confirmed", true)
    .single<UserProfile>()

  if (userError || !currentUser) redirect("/upload")

  const { data: allOthers } = await supabase
    .from("users")
    .select("*")
    .eq("is_confirmed", true)
    .neq("id", userId)
    .order("created_at", { ascending: true })

  const others = (allOthers ?? []) as UserProfile[]

  const matches = others.filter((u) =>
    u.lifestyle_tags.some((t) => currentUser.lifestyle_tags.includes(t))
  )

  const groupMembers: UserProfile[] = [currentUser, ...matches.slice(0, 4)]
  const memberIds = groupMembers.map((m) => m.id)

  // Count tag frequency to determine dominant tag
  const tagCounts: Partial<Record<LifestyleTag, number>> = {}
  for (const member of groupMembers) {
    for (const tag of member.lifestyle_tags) {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1
    }
  }

  let dominantTag: LifestyleTag = currentUser.lifestyle_tags[0]
  let maxCount = 0
  for (const [tag, count] of Object.entries(tagCounts) as [LifestyleTag, number][]) {
    if (count > maxCount || (count === maxCount && tag < dominantTag)) {
      dominantTag = tag
      maxCount = count
    }
  }

  const scene = SCENE_MAP[dominantTag] ?? {
    name: "Volunteer Park Conservatory",
    description: "Meet somewhere beautiful and let the conversation take you from there.",
  }

  const sharedTags = (Object.entries(tagCounts) as [LifestyleTag, number][])
    .filter(([, count]) => count >= 2)
    .map(([tag]) => tag)
    .sort()

  // Persist or retrieve the group record so chat can reference it
  let groupId: string | null = null

  const { data: existingGroup } = await supabase
    .from("groups")
    .select("id")
    .contains("member_ids", [userId])
    .limit(1)
    .single()

  if (existingGroup?.id) {
    groupId = existingGroup.id
  } else {
    const { data: newGroup } = await supabase
      .from("groups")
      .insert({
        member_ids: memberIds,
        shared_tags: sharedTags,
        suggested_scene: scene.name,
        scene_description: scene.description,
      })
      .select("id")
      .single()
    groupId = newGroup?.id ?? null
  }

  // Signed face photo URLs for all members
  const membersWithUrls = await Promise.all(
    groupMembers.map(async (member) => {
      const { data: urlData } = await supabase.storage
        .from("face-photos")
        .createSignedUrl(member.face_photo_url, 3600)
      return { ...member, signedFaceUrl: urlData?.signedUrl ?? null }
    })
  )

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="w-full max-w-lg mx-auto space-y-10">

        {/* Nav */}
        <div className="flex items-center justify-between">
          <Link href="/me" className="text-sm text-gray-400 hover:text-gray-600">
            ← Your profile
          </Link>
          <Link href="/browse" className="text-sm text-gray-500 hover:text-gray-800">
            Browse all →
          </Link>
        </div>

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Your Group</h1>
          <p className="text-gray-500 text-sm mt-1">
            {groupMembers.length} {groupMembers.length === 1 ? "person" : "people"} with a shared vibe.
          </p>
        </div>

        {/* Members */}
        <section>
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-4">Members</p>
          <div className="flex gap-5 flex-wrap">
            {membersWithUrls.map((member, i) => (
              <div key={member.id} className="flex flex-col items-center gap-2">
                <div
                  className={`relative w-20 h-20 rounded-full overflow-hidden bg-gray-100 shadow ${
                    member.id === userId ? "ring-2 ring-gray-900" : "ring-1 ring-gray-200"
                  }`}
                >
                  {member.signedFaceUrl ? (
                    <Image
                      src={member.signedFaceUrl}
                      alt={i === 0 ? "You" : "Member photo"}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">?</div>
                  )}
                </div>
                {i === 0 && <span className="text-xs text-gray-400">You</span>}
                <div className="flex flex-wrap justify-center gap-1 max-w-[88px]">
                  {member.lifestyle_tags.slice(0, 1).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600 capitalize"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Shared tags */}
        {sharedTags.length > 0 && (
          <section>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">What you share</p>
            <div className="flex flex-wrap gap-2">
              {sharedTags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 bg-gray-900 text-white rounded-full text-sm capitalize"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Scene */}
        <section>
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-3">Suggested meetup</p>
          <div className="bg-gray-50 rounded-2xl p-6 space-y-3">
            <p className="font-semibold text-gray-900 text-lg">{scene.name}</p>
            <p className="text-gray-500 text-sm leading-relaxed">{scene.description}</p>
            <span className="inline-block px-2.5 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs capitalize">
              {dominantTag}
            </span>
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          {groupId && (
            <Link
              href={`/group/chat?groupId=${groupId}`}
              className="block w-full text-center py-3 bg-gray-900 text-white rounded-xl font-medium text-sm hover:bg-gray-700 transition-colors"
            >
              Start Group Chat →
            </Link>
          )}
          <Link
            href="/browse"
            className="block w-full text-center py-3 border border-gray-200 text-gray-600 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors"
          >
            Browse More Profiles
          </Link>
        </div>

      </div>
    </main>
  )
}
