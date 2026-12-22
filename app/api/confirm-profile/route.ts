// POST /api/confirm-profile
// Upserts the current user's profile using their Supabase auth user ID as the primary key.
// Regenerating a profile replaces the existing record.
//
// Request body:
//   facePhotoPath, spacePhotoPath, aiProfile, lifestyleTags  (required)
//   displayName, city, age, lifeClues                         (optional)
// Response: { userId: string }

import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"
import { discoverNewCircles } from "@/lib/circleGen"
import { sanitizeLifeClues } from "@/lib/vibes"

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
    }

    const body = await request.json()
    const {
      facePhotoPath,
      spacePhotoPath,
      aiProfile,
      lifestyleTags,
      lifeClues,
      displayName: bodyDisplayName,
      city,
      age,
    } = body as {
      facePhotoPath?: string
      spacePhotoPath?: string
      aiProfile?: string
      lifestyleTags?: string[]
      lifeClues?: unknown
      displayName?: string | null
      city?: string | null
      age?: number | null
    }

    if (!facePhotoPath || !spacePhotoPath || !aiProfile || !lifestyleTags?.length) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 })
    }
    if (lifestyleTags.length < 3 || lifestyleTags.length > 6) {
      return NextResponse.json(
        { error: "lifestyleTags must contain between 3 and 6 tags." },
        { status: 400 }
      )
    }

    // Prefer the explicit value from the request body, then fall back to the
    // signup-time username we tucked into user_metadata.
    const displayName =
      bodyDisplayName?.trim() ||
      (user.user_metadata?.username as string | undefined)?.trim() ||
      null

    const supabase = createServerClient()

    const { data, error } = await supabase
      .from("users")
      .upsert(
        {
          id: user.id,
          display_name: displayName,
          city: city ?? null,
          age: typeof age === "number" ? age : null,
          face_photo_url: facePhotoPath,
          space_photo_url: spacePhotoPath,
          ai_profile: aiProfile,
          lifestyle_tags: lifestyleTags,
          // Life clues are display-only. A re-shoot replaces the old set.
          custom_tags: sanitizeLifeClues(lifeClues),
          is_confirmed: true,
        },
        { onConflict: "id" }
      )
      .select("id")
      .single()

    if (error || !data) {
      console.error("[confirm-profile] upsert error:", error)
      return NextResponse.json({ error: "Failed to save your profile. Please try again." }, { status: 500 })
    }

    // After a fresh confirm (signup OR re-shoot), discover any new circles
    // that just became viable thanks to this user's tag set. AI fields are
    // intentionally left blank — backfill fills them on first view, keeping
    // this response fast.
    try {
      await discoverNewCircles(supabase, user.id)
    } catch (err) {
      console.error("[confirm-profile] discoverNewCircles failed (non-fatal):", err)
    }

    return NextResponse.json({ userId: data.id })
  } catch (err) {
    console.error("[confirm-profile]", err)
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}
