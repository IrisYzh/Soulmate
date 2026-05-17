// POST /api/confirm-profile
// Upserts the current user's profile using their Supabase auth user ID as the primary key.
// Regenerating a profile replaces the existing record.
//
// Request body: { facePhotoPath, spacePhotoPath, aiProfile, lifestyleTags, customTags }
// Response: { userId: string }

import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
    }

    const body = await request.json()
    const { facePhotoPath, spacePhotoPath, aiProfile, lifestyleTags, customTags } = body as {
      facePhotoPath?: string
      spacePhotoPath?: string
      aiProfile?: string
      lifestyleTags?: string[]
      customTags?: string[]
    }

    if (!facePhotoPath || !spacePhotoPath || !aiProfile || !lifestyleTags?.length) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 })
    }

    const displayName = (user.user_metadata?.username as string | undefined) ?? null

    const supabase = createServerClient()

    const { data, error } = await supabase
      .from("users")
      .upsert(
        {
          id: user.id,
          display_name: displayName,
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
      console.error("[confirm-profile] upsert error:", error)
      return NextResponse.json({ error: "Failed to save your profile. Please try again." }, { status: 500 })
    }

    return NextResponse.json({ userId: data.id })
  } catch (err) {
    console.error("[confirm-profile]", err)
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}
