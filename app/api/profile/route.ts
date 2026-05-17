// PATCH /api/profile — updates the current user's ai_profile text.
// Body: { aiProfile: string }

import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
  }

  const body = await request.json()
  const { aiProfile } = body as { aiProfile?: string }

  if (!aiProfile?.trim()) {
    return NextResponse.json({ error: "aiProfile is required." }, { status: 400 })
  }

  const supabase = createServerClient()

  const { error } = await supabase
    .from("users")
    .update({ ai_profile: aiProfile.trim() })
    .eq("id", user.id)

  if (error) {
    console.error("[profile PATCH]", error)
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
