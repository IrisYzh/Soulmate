// Issue #3: Integrate GPT-4o to Generate AI Profile from Photos
//
// POST /api/confirm-profile
// Request body: {
//   facePhotoPath:   string   — Supabase Storage object path
//   spacePhotoPath:  string   — Supabase Storage object path
//   aiProfile:       string   — (possibly edited) profile text
//   lifestyleTags:   string[] — predefined lifestyle tags
//   customTags:      string[] — GPT-4o generated custom tags
// }
//
// Response: { userId: string }

import { NextRequest, NextResponse } from "next/server"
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
        { error: "Missing required fields: facePhotoPath, spacePhotoPath, aiProfile, lifestyleTags." },
        { status: 400 }
      )
    }

    const supabase = createServerClient()

    const { data, error } = await supabase
      .from("users")
      .insert({
        face_photo_url: facePhotoPath,
        space_photo_url: spacePhotoPath,
        ai_profile: aiProfile,
        lifestyle_tags: lifestyleTags,
        custom_tags: customTags ?? [],
        is_confirmed: true,
      })
      .select("id")
      .single()

    if (error || !data) {
      console.error("[confirm-profile] Supabase insert error:", error)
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
