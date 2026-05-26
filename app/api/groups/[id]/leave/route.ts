// POST /api/groups/[id]/leave
// Removes the current user from the circle's joined_ids array. The user is
// kept in member_ids so the circle still shows up as a candidate in their
// /browse — they can re-join later if they change their mind.
//
// Idempotent: if the user wasn't joined, return success anyway.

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
    .select("id, joined_ids")
    .eq("id", id)
    .single<{ id: string; joined_ids: string[] }>()

  if (fetchErr || !group) {
    return NextResponse.json({ error: "Circle not found." }, { status: 404 })
  }

  if (!group.joined_ids.includes(user.id)) {
    return NextResponse.json({ ok: true, alreadyLeft: true })
  }

  const newJoined = group.joined_ids.filter((uid) => uid !== user.id)
  const { error: updateErr } = await supabase
    .from("groups")
    .update({ joined_ids: newJoined })
    .eq("id", id)

  if (updateErr) {
    console.error("[groups/leave]", updateErr)
    return NextResponse.json({ error: "Failed to leave circle." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
