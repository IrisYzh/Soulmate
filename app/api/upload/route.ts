// Issue #2: Set Up Two-Photo Upload Flow with Supabase Storage
//
// POST /api/upload
// Request body: none
//
// Response:
// {
//   face:  { path: string, token: string }
//   space: { path: string, token: string }
// }
//
// The client uses these tokens to call:
//   supabase.storage.from(bucket).uploadToSignedUrl(path, token, file)
// This keeps the service role key server-side only.

import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST() {
  try {
    const supabase = createServerClient()
    const sessionId = crypto.randomUUID()

    const facePhotoPath = `${sessionId}/face`
    const spacePhotoPath = `${sessionId}/space`

    const [faceResult, spaceResult] = await Promise.all([
      supabase.storage.from("face-photos").createSignedUploadUrl(facePhotoPath),
      supabase.storage.from("space-photos").createSignedUploadUrl(spacePhotoPath),
    ])

    if (faceResult.error) {
      console.error("[upload] face-photos bucket error:", faceResult.error.message)
      return NextResponse.json(
        { error: "Could not generate upload URL for face photo." },
        { status: 500 }
      )
    }

    if (spaceResult.error) {
      console.error("[upload] space-photos bucket error:", spaceResult.error.message)
      return NextResponse.json(
        { error: "Could not generate upload URL for space photo." },
        { status: 500 }
      )
    }

    return NextResponse.json({
      face: {
        path: faceResult.data.path,
        token: faceResult.data.token,
      },
      space: {
        path: spaceResult.data.path,
        token: spaceResult.data.token,
      },
    })
  } catch (err) {
    console.error("[upload]", err)
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}
