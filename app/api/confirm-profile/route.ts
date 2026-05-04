// POST /api/confirm-profile
// Upserts the current user's profile using the soulmate_uid cookie as the primary key.
// If the user already has a profile (from a previous upload), it is replaced.
//
// Request body: {
//   facePhotoPath:   string
//   spacePhotoPath:  string
//   aiProfile:       string
//   lifestyleTags:   string[]
//   customTags:      string[]
// }
// Response: { userId: string }

import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { facePhotoPath, spacePhotoPath, aiProfile, lifestyleTags, customTags } = body as {
      facePhotoPath?: string
      spacePhotoPath?: string
      aiProfile?: string
      lifestyleTags?: string[]
      customTags?: string[]
    }

    if (!facePhotoPath || !spacePhotoPath || !aiProfile || !lifestyleTags?.length) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      )
    }

    const cookieStore = await cookies()
    const userId = cookieStore.get("soulmate_uid")?.value

    if (!userId) {
      return NextResponse.json(
        { error: "No user identity found. Please refresh and try again." },
        { status: 400 }
      )
    }

    const supabase = createServerClient()

    const { data, error } = await supabase
      .from("users")
      .upsert(
        {
          id: userId,
          face_photo_url: facePhotoPath,
          space_photo_url: spacePhotoPath,
          ai_profile: aiProfile,
          lifestyle_tags: lifestyleTags,
          custom_tags: customTags ?? [],
          is_confirmed: true,
        },
        { onConflict: "id" }
      )
      .select("id")
      .single()

    if (error || !data) {
      console.error("[confirm-profile] Supabase upsert error:", error)
      return NextResponse.json(
        { error: "Failed to save your profile. Please try again." },
        { status: 500 }
      )
    }

    return NextResponse.json({ userId: data.id })
  } catch (err) {
    console.error("[confirm-profile]", err)
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}
