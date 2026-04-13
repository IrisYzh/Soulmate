// Issue #3: Integrate GPT-4o to Generate AI Profile from Photos
//
// POST /api/confirm-profile
// Request body: {
//   facePhotoUrl: string,
//   spacePhotoUrl: string,
//   aiProfile: string,
//   lifestyleTags: string[]
// }
//
// Response: { userId: string }
//
// TODO:
//   1. Validate all required fields in the request body
//   2. Use createServerClient() (service role key) to bypass RLS
//   3. Insert a new row into the `users` table with is_confirmed: true
//   4. Return the new user's UUID so the client can navigate to /profile?id=<uuid>

import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { facePhotoUrl, spacePhotoUrl, aiProfile, lifestyleTags } = body

    if (!facePhotoUrl || !spacePhotoUrl || !aiProfile || !lifestyleTags) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      )
    }

    // TODO: insert into Supabase users table (Issue #3)
    return NextResponse.json({ error: "Not implemented yet." }, { status: 501 })
  } catch (err) {
    console.error("[confirm-profile]", err)
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}
