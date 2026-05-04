// GET  /api/messages?groupId=xxx   → returns messages with sender face_photo_url
// POST /api/messages               → sends a message (reads user_id from cookie)

import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createServerClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const groupId = request.nextUrl.searchParams.get("groupId")
  if (!groupId) {
    return NextResponse.json({ error: "groupId is required." }, { status: 400 })
  }

  const supabase = createServerClient()

  const { data, error } = await supabase
    .from("group_messages")
    .select("id, group_id, user_id, message, created_at, users(face_photo_url)")
    .eq("group_id", groupId)
    .order("created_at", { ascending: true })

  if (error) {
    console.error("[messages GET]", error)
    return NextResponse.json({ error: "Failed to load messages." }, { status: 500 })
  }

  // Generate a signed face photo URL for each unique sender
  const uniquePaths = [
    ...new Set(
      (data ?? [])
        .map((m) => (m.users as unknown as { face_photo_url: string } | null)?.face_photo_url)
        .filter(Boolean) as string[]
    ),
  ]

  const signedUrls: Record<string, string> = {}
  await Promise.all(
    uniquePaths.map(async (path) => {
      const { data: urlData } = await supabase.storage
        .from("face-photos")
        .createSignedUrl(path, 3600)
      if (urlData?.signedUrl) signedUrls[path] = urlData.signedUrl
    })
  )

  const messages = (data ?? []).map((m) => {
    const facePath = (m.users as unknown as { face_photo_url: string } | null)?.face_photo_url ?? ""
    return {
      id: m.id,
      group_id: m.group_id,
      user_id: m.user_id,
      message: m.message,
      created_at: m.created_at,
      avatar_url: signedUrls[facePath] ?? null,
    }
  })

  return NextResponse.json({ messages })
}

export async function POST(request: NextRequest) {
  const cookieStore = await cookies()
  const userId = cookieStore.get("soulmate_uid")?.value

  if (!userId) {
    return NextResponse.json({ error: "No user identity found." }, { status: 401 })
  }

  const body = await request.json()
  const { groupId, message } = body as { groupId?: string; message?: string }

  if (!groupId || !message?.trim()) {
    return NextResponse.json({ error: "groupId and message are required." }, { status: 400 })
  }

  const supabase = createServerClient()

  const { error } = await supabase.from("group_messages").insert({
    group_id: groupId,
    user_id: userId,
    message: message.trim(),
  })

  if (error) {
    console.error("[messages POST]", error)
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
