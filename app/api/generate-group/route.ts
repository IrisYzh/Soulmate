// POST /api/generate-group
// Thin HTTP wrapper around `lib/groupAI.ts:generateGroupAI`. The actual OpenAI
// call now lives in the lib so server-side callers (lib/circleGen.ts) can
// invoke it directly without an internal HTTP hop.
//
// Request body: { sharedTags: string[], cities: string[] }
// Response:     { title, suggested_scene, scene_description }

import { NextRequest, NextResponse } from "next/server"
import { generateGroupAI } from "@/lib/groupAI"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sharedTags, cities } = body as {
      sharedTags?: unknown
      cities?: unknown
    }
    if (!Array.isArray(sharedTags) || !Array.isArray(cities)) {
      return NextResponse.json(
        { error: "sharedTags and cities arrays are required." },
        { status: 400 }
      )
    }

    const result = await generateGroupAI(sharedTags as string[], cities as string[])
    if (!result) {
      return NextResponse.json(
        { error: "Failed to generate group. Check server logs." },
        { status: 500 }
      )
    }
    return NextResponse.json(result)
  } catch (err) {
    console.error("[generate-group]", err)
    return NextResponse.json(
      { error: "Failed to generate group. Please try again." },
      { status: 500 }
    )
  }
}
