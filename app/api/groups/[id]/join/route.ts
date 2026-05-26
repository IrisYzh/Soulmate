// POST /api/groups/[id]/join
// Adds the current user to the circle's joined_ids array. The user must
// already be in member_ids (i.e. the algorithm suggested this circle to them).
//
// Idempotent — calling repeatedly is safe; the user is added at most once.

import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
  }

  const supabase = createServerClient()

  const { data: group, error: fetchErr } = await supabase
    .from("groups")
    .select("id, member_ids, joined_ids")
    .eq("id", id)
    .single<{ id: string; member_ids: string[]; joined_ids: string[] }>()

  if (fetchErr || !group) {
    return NextResponse.json({ error: "Circle not found." }, { status: 404 })
  }

  if (!group.member_ids.includes(user.id)) {
    return NextResponse.json(
      { error: "You weren't matched to this circle." },
      { status: 403 }
    )
  }

  if (group.joined_ids.includes(user.id)) {
    // Already joined — return success so the client can navigate either way.
    return NextResponse.json({ ok: true, alreadyJoined: true, groupId: id })
  }

  const newJoined = [...group.joined_ids, user.id]
  const { error: updateErr } = await supabase
    .from("groups")
    .update({ joined_ids: newJoined })
    .eq("id", id)

  if (updateErr) {
    console.error("[groups/join]", updateErr)
    return NextResponse.json({ error: "Failed to join circle." }, { status: 500 })
  }

  return NextResponse.json({ ok: true, groupId: id })
}
