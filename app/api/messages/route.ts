// GET  /api/messages?groupId=xxx   → returns messages with sender avatar_url
// POST /api/messages               → sends a message (reads user from auth session)

import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"
import { signedPhotoUrl } from "@/lib/storage"

export async function GET(request: NextRequest) {
  const groupId = request.nextUrl.searchParams.get("groupId")
  if (!groupId) {
    return NextResponse.json({ error: "groupId is required." }, { status: 400 })
  }

  const supabase = createServerClient()

  // 1. Pull the raw messages (no join — group_messages.user_id has no FK
  //    to public.users, so PostgREST relationship inference fails if we try
  //    to embed `users(face_photo_url)`).
  const { data: rows, error } = await supabase
    .from("group_messages")
    .select("id, group_id, user_id, message, created_at")
    .eq("group_id", groupId)
    .order("created_at", { ascending: true })

  if (error) {
    console.error("[messages GET]", error)
    return NextResponse.json({ error: "Failed to load messages." }, { status: 500 })
  }

  // 2. Resolve each sender's face_photo_url in a second query, then sign each
  //    distinct path once and stitch the result back into the messages.
  const userIds = Array.from(new Set((rows ?? []).map((m) => m.user_id as string)))

  const facePaths: Record<string, string | null> = {}
  if (userIds.length > 0) {
    const { data: senders } = await supabase
      .from("users")
      .select("id, face_photo_url")
      .in("id", userIds)
    for (const s of senders ?? []) {
      facePaths[s.id as string] = (s.face_photo_url as string) ?? null
    }
  }

  const distinctPaths = Array.from(
    new Set(Object.values(facePaths).filter((p): p is string => Boolean(p)))
  )
  const signedUrls: Record<string, string> = {}
  await Promise.all(
    distinctPaths.map(async (path) => {
      const url = await signedPhotoUrl(supabase, "face-photos", path, 3600, "messages — sender avatar")
      if (url) signedUrls[path] = url
    })
  )

  const messages = (rows ?? []).map((m) => {
    const facePath = facePaths[m.user_id as string]
    return {
      id: m.id,
      group_id: m.group_id,
      user_id: m.user_id,
      message: m.message,
      created_at: m.created_at,
      avatar_url: facePath ? signedUrls[facePath] ?? null : null,
    }
  })

  return NextResponse.json({ messages })
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
  }

  const body = await request.json()
  const { groupId, message } = body as { groupId?: string; message?: string }

  if (!groupId || !message?.trim()) {
    return NextResponse.json({ error: "groupId and message are required." }, { status: 400 })
  }

  const supabase = createServerClient()

  const { error } = await supabase.from("group_messages").insert({
    group_id: groupId,
    user_id: user.id,
    message: message.trim(),
  })

  if (error) {
    console.error("[messages POST]", error)
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
