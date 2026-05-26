// /group — the "joined circles" list.
//
// Only shows circles where the current user is in joined_ids (i.e. they've
// explicitly clicked "join this circle" on a candidate suggestion from
// /browse?tab=circles). Matched-but-unjoined circles do NOT appear here.

import { createServerClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { redirect } from "next/navigation"
import type { Group, UserProfile } from "@/lib/types"
import { signedPhotoUrl } from "@/lib/storage"
import GroupLobbyClient from "./GroupLobbyClient"

export const revalidate = 0

export default async function GroupPage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const supabase = createServerClient()

  // Fetch the user's joined circles.
  const { data: joinedRaw } = await supabase
    .from("groups")
    .select("*")
    .contains("joined_ids", [user.id])
    .order("meeting_at", { ascending: true })

  const joined = (joinedRaw ?? []) as Group[]

  // Current user avatar for the header
  const { data: me } = await supabase
    .from("users")
    .select("face_photo_url")
    .eq("id", user.id)
    .maybeSingle<Pick<UserProfile, "face_photo_url">>()

  let myAvatarUrl: string | null = null
  if (me?.face_photo_url) {
    myAvatarUrl = await signedPhotoUrl(supabase, "face-photos", me.face_photo_url, 3600, "group lobby — me")
  }

  // If the user has no joined circles yet, show the empty state.
  if (joined.length === 0) {
    return <GroupLobbyClient circles={[]} myAvatarUrl={myAvatarUrl} />
  }

  // Resolve member info for each joined circle (for the avatar stack on the card).
  const allMemberIds = Array.from(
    new Set(joined.flatMap((g) => g.member_ids ?? []))
  )
  const { data: membersRaw } = await supabase
    .from("users")
    .select("id, display_name, face_photo_url")
    .in("id", allMemberIds)

  const userMap = new Map(
    (membersRaw ?? []).map((m) => [m.id as string, m])
  )

  const circles = await Promise.all(
    joined.map(async (g) => {
      const members = await Promise.all(
        (g.member_ids ?? []).slice(0, 4).map(async (mid) => {
          const m = userMap.get(mid)
          if (!m) return null
          const signedUrl = await signedPhotoUrl(
            supabase,
            "face-photos",
            m.face_photo_url as string,
            3600,
            `group lobby — member ${mid}`
          )
          const name =
            (m.display_name as string | null) ??
            ((m.face_photo_url as string).startsWith("demo/")
              ? ((m.face_photo_url as string).match(/^demo\/([^-]+)-face/)?.[1] ?? "Soul")
                  .replace(/^\w/, (c: string) => c.toUpperCase())
              : "Soul")
          return {
            id: mid,
            name,
            signedUrl,
            isMe: mid === user.id,
          }
        })
      )
      return {
        id: g.id,
        title: g.title,
        sceneName: g.suggested_scene,
        meetingAt: g.meeting_at,
        sharedTags: g.shared_tags,
        members: members.filter((m): m is NonNullable<typeof m> => m !== null),
        memberCount: g.member_ids?.length ?? 0,
        activeCount: g.joined_ids?.length ?? 0,
      }
    })
  )

  return <GroupLobbyClient circles={circles} myAvatarUrl={myAvatarUrl} />
}
