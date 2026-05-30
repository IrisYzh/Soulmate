// /circle/[id] — dedicated detail page for a circle the user has joined.
// Reached from the chat header (tapping a member avatar).
//
// Gated to members only — non-members get redirected to /browse?tab=circles
// so they can browse public circles instead.

import { notFound, redirect } from "next/navigation"
import { createServerClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { signedPhotoUrl } from "@/lib/storage"
import { backfillCircleAI } from "@/lib/circleGen"
import type { Group } from "@/lib/types"
import CircleDetailClient from "./CircleDetailClient"

export const revalidate = 0

export default async function CircleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const user = await getCurrentUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(`/circle/${id}`)}`)

  const supabase = createServerClient()

  const { data: group, error } = await supabase
    .from("groups")
    .select("*")
    .eq("id", id)
    .single<Group>()

  if (error || !group) notFound()
  if (!group.joined_ids.includes(user.id)) {
    // Not a joined member yet — bounce to the public browse so they can join.
    redirect(`/browse?tab=circles`)
  }

  // Lazy backfill: if the original AI generation failed at creation time
  // (e.g. OPENAI_API_KEY was unset in prod), title/scene/description will be
  // empty. Try again now and use the fresh values for this render.
  const aiFields = await backfillCircleAI(supabase, group)
  group.title = aiFields.title
  group.suggested_scene = aiFields.suggested_scene
  group.scene_description = aiFields.scene_description

  // Fetch each member's display info + signed face URL
  const { data: memberRows } = await supabase
    .from("users")
    .select("id, display_name, face_photo_url, city")
    .in("id", group.member_ids)

  const members = await Promise.all(
    (memberRows ?? []).map(async (m) => {
      const signedUrl = await signedPhotoUrl(
        supabase,
        "face-photos",
        m.face_photo_url,
        3600,
        `circle ${id} — member ${m.id}`
      )
      const name =
        (m.display_name as string | null) ??
        (m.face_photo_url.startsWith("demo/")
          ? (m.face_photo_url.match(/^demo\/([^-]+)-face/)?.[1] ?? "Soul")
              .replace(/^\w/, (c: string) => c.toUpperCase())
          : "Soul")
      return {
        id: m.id as string,
        name,
        city: (m.city as string | null) ?? null,
        signedUrl,
        isMe: m.id === user.id,
      }
    })
  )

  // Preserve the order from group.member_ids
  const order = new Map(group.member_ids.map((mid, i) => [mid, i]))
  members.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99))

  return (
    <CircleDetailClient
      groupId={group.id}
      title={group.title}
      sceneName={group.suggested_scene}
      sceneDescription={group.scene_description}
      meetingAt={group.meeting_at}
      sharedTags={group.shared_tags}
      members={members}
    />
  )
}
