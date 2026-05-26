// GET /api/groups?id=xxx
// Returns the group's meta + its member list with signed face-photo URLs.
// Used by the chat page so it can render the title, location, and member
// avatars in the header without exposing service-role auth to the client.

import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"
import { signedPhotoUrl } from "@/lib/storage"

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id")
  if (!id) {
    return NextResponse.json({ error: "id is required." }, { status: 400 })
  }

  const supabase = createServerClient()

  const { data: group, error: groupErr } = await supabase
    .from("groups")
    .select("id, title, suggested_scene, scene_description, meeting_at, member_ids, shared_tags")
    .eq("id", id)
    .single()

  if (groupErr || !group) {
    return NextResponse.json({ error: "Group not found." }, { status: 404 })
  }

  const memberIds = (group.member_ids as string[]) ?? []
  let membersWithUrls: { id: string; name: string; signedUrl: string | null }[] = []

  if (memberIds.length > 0) {
    const { data: members } = await supabase
      .from("users")
      .select("id, display_name, face_photo_url")
      .in("id", memberIds)

    membersWithUrls = await Promise.all(
      (members ?? []).map(async (m) => {
        const signedUrl = await signedPhotoUrl(
          supabase,
          "face-photos",
          m.face_photo_url,
          3600,
          `group ${id} — member ${m.id}`
        )
        const facePath = m.face_photo_url ?? ""
        const name: string =
          (m.display_name as string | null) ??
          (facePath.startsWith("demo/")
            ? (facePath.match(/^demo\/([^-]+)-face/)?.[1] ?? "Soul")
                .replace(/^\w/, (c: string) => c.toUpperCase())
            : "Soul")
        return {
          id: m.id,
          name,
          signedUrl,
        }
      })
    )

    // Preserve the order from member_ids so the UI is deterministic.
    const order = new Map(memberIds.map((id, i) => [id, i]))
    membersWithUrls.sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99))
  }

  return NextResponse.json({ group, members: membersWithUrls })
}
