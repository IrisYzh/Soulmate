// POST /api/generate-profile
// Request body:  { facePhotoPath: string, spacePhotoPath: string }
// Response:      { profile: string, predefined_tags: string[] }
//
// Signed Supabase URLs are intentionally NOT included in the response — they
// only exist server-side for the GPT-4o vision call. The client renders the
// uploaded files from its local URL.createObjectURL preview.

import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"
import { createServerClient } from "@/lib/supabase/server"
import type { LifestyleTag } from "@/lib/types"
import { antonymPromptHint, dedupeAntonyms } from "@/lib/tagRules"

const PREDEFINED_TAGS: LifestyleTag[] = [
  "artistic", "foodie", "music-lover", "gamer", "anime",
  "bookworm", "crafting", "coffee-lover", "traveler", "outdoorsy",
  "fitness", "homebody", "vegetarian",
  "pet-parent", "lgbtq+",
]

function stripMarkdownFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim()
}

interface GPT4oResult {
  profile: string
  predefined_tags: LifestyleTag[]
}

async function callGPT4o(
  openai: OpenAI,
  facePhotoUrl: string,
  spacePhotoUrl: string,
  retry = false
): Promise<GPT4oResult> {
  const retryAddendum = retry
    ? " Return ONLY the raw JSON object. No markdown, no explanation, no extra text."
    : ""

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 400,
    temperature: 0.8,
    messages: [
      {
        role: "system",
        content:
          "You are helping create fun, casual dating app profiles. Write in first-person perspective using 'I' and 'my'. Return only valid JSON with no markdown code fences or extra text.",
      },
      {
        role: "user",
        content: [
          { type: "image_url", image_url: { url: facePhotoUrl, detail: "low" } },
          { type: "image_url", image_url: { url: spacePhotoUrl, detail: "low" } },
          {
            type: "text",
            text:
              `Look at these two photos and write a dating app self-introduction for the person they show.\n\n` +
              `Photo 1 ("you") shows the user — could be a portrait, OR them doing something they love (cooking, climbing, painting, gaming, anywhere they're in their element). Read their look + activity + setting for clues about personality and interests.\n\n` +
              `Photo 2 ("your world") shows a place that captures their vibe — could be their bedroom or living space, a favourite café, a trail, a workshop, an outdoor spot. Read the props, light, and arrangement for clues about taste and lifestyle.\n\n` +
              `Return this exact JSON shape:\n` +
              `{ "profile": string, "predefined_tags": string[] }\n\n` +
              `profile: 2-3 sentences written as if the person is introducing themselves. Use "I" and "my". Be warm, playful, and conversational — like a real person, not an analyst. Feel free to include 1-2 relevant emojis. Cover what they care about, how they spend their time, or the kind of person they are.\n\n` +
              `predefined_tags: choose 3-5 items from this exact list (no other values allowed): ${PREDEFINED_TAGS.join(", ")}. Pick the ones that best capture this person's vibe based on what you see in BOTH photos. ${antonymPromptHint()}\n\n` +
              `Only return these two keys. No other text.` +
              retryAddendum,
          },
        ],
      },
    ],
  })

  const raw = response.choices[0]?.message?.content ?? ""
  const cleaned = stripMarkdownFences(raw)

  let parsed: unknown
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    if (!retry) return callGPT4o(openai, facePhotoUrl, spacePhotoUrl, true)
    throw new Error(`GPT-4o returned unparseable JSON: ${raw.slice(0, 200)}`)
  }

  const p = parsed as Record<string, unknown>

  if (
    typeof p.profile !== "string" || !p.profile ||
    !Array.isArray(p.predefined_tags) || p.predefined_tags.length === 0
  ) {
    if (!retry) return callGPT4o(openai, facePhotoUrl, spacePhotoUrl, true)
    throw new Error("GPT-4o response missing required fields.")
  }

  // Filter predefined tags to only allowed values, dedupe, drop conflicting
  // antonyms (e.g. homebody + outdoorsy), then cap at 6.
  const deduped = Array.from(
    new Set(
      (p.predefined_tags as string[]).filter(
        (t): t is LifestyleTag => PREDEFINED_TAGS.includes(t as LifestyleTag)
      )
    )
  )
  const validPredefined = dedupeAntonyms(deduped).slice(0, 6)
  if (validPredefined.length === 0) {
    console.warn(
      "[generate-profile] AI returned no valid predefined tags — falling back to 'foodie'. " +
      `Raw tags from AI: ${JSON.stringify(p.predefined_tags)}`
    )
    validPredefined.push("foodie")
  }

  return {
    profile: p.profile as string,
    predefined_tags: validPredefined,
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { facePhotoPath, spacePhotoPath } = body as {
      facePhotoPath?: string
      spacePhotoPath?: string
    }

    if (!facePhotoPath || !spacePhotoPath) {
      return NextResponse.json(
        { error: "Both facePhotoPath and spacePhotoPath are required." },
        { status: 400 }
      )
    }

    // Generate fresh pre-signed GET URLs right before the GPT-4o call
    const supabase = createServerClient()
    const SIGNED_URL_TTL = 3600

    const [faceUrlResult, spaceUrlResult] = await Promise.all([
      supabase.storage.from("face-photos").createSignedUrl(facePhotoPath, SIGNED_URL_TTL),
      supabase.storage.from("space-photos").createSignedUrl(spacePhotoPath, SIGNED_URL_TTL),
    ])

    if (faceUrlResult.error || !faceUrlResult.data?.signedUrl) {
      console.error("[generate-profile] face signed URL error:", faceUrlResult.error)
      return NextResponse.json(
        { error: "Could not access face photo. Please try uploading again." },
        { status: 500 }
      )
    }
    if (spaceUrlResult.error || !spaceUrlResult.data?.signedUrl) {
      console.error("[generate-profile] space signed URL error:", spaceUrlResult.error)
      return NextResponse.json(
        { error: "Could not access space photo. Please try uploading again." },
        { status: 500 }
      )
    }

    const facePhotoUrl = faceUrlResult.data.signedUrl
    const spacePhotoUrl = spaceUrlResult.data.signedUrl

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const { profile, predefined_tags } = await callGPT4o(
      openai,
      facePhotoUrl,
      spacePhotoUrl
    )

    // Do NOT include facePhotoUrl/spacePhotoUrl in the response — see header
    // comment. They're consumed only by the GPT-4o call above.
    return NextResponse.json({
      profile,
      predefined_tags,
    })
  } catch (err) {
    console.error("[generate-profile]", err)
    return NextResponse.json(
      { error: "Failed to generate profile. Please try again." },
      { status: 500 }
    )
  }
}
