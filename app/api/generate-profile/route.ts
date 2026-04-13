// Issue #3: Integrate GPT-4o to Generate AI Profile from Photos
//
// POST /api/generate-profile
// Request body: { facePhotoPath: string, spacePhotoPath: string }
//   - Both paths are Supabase Storage object paths (not full URLs)
//
// Response: { profile: string, tags: string[] }
//
// TODO:
//   1. Validate request body — ensure both photo paths are present
//   2. Generate fresh pre-signed GET URLs for both photos via createServerClient()
//      (always generate right before the GPT-4o call to avoid URL expiration)
//   3. Send structured prompt to GPT-4o with both images:
//        system: "You are a lifestyle analyst. Return only valid JSON with no markdown fences."
//        user:   [face image] [space image] + text prompt
//        max_tokens: 300, temperature: 0.7
//   4. Strip markdown code fences before JSON.parse
//   5. Wrap parsing in try/catch — retry once with explicit "return only valid JSON" on failure
//   6. Validate that profile is a non-empty string and tags is a non-empty array
//   7. Return { profile, tags } — do NOT save to DB here; saving happens in /api/confirm-profile

import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { facePhotoPath, spacePhotoPath } = body

    if (!facePhotoPath || !spacePhotoPath) {
      return NextResponse.json(
        { error: "Both facePhotoPath and spacePhotoPath are required." },
        { status: 400 }
      )
    }

    // TODO: implement GPT-4o call (Issue #3)
    return NextResponse.json({ error: "Not implemented yet." }, { status: 501 })
  } catch (err) {
    console.error("[generate-profile]", err)
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}
