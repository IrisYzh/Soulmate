// POST /api/generate-group
// Generates an evocative circle name + recommended scene/activity using GPT-4o,
// based on the group's shared lifestyle vibes and the members' cities.
//
// Request body: { sharedTags: string[], cities: string[] }
// Response:     { title: string, suggested_scene: string, scene_description: string }

import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"

function stripMarkdownFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim()
}

interface AIGroupResult {
  title: string
  suggested_scene: string
  scene_description: string
}

async function callGPT4o(
  openai: OpenAI,
  sharedTags: string[],
  cities: string[],
  retry = false
): Promise<AIGroupResult> {
  const retryAddendum = retry
    ? " Return ONLY the raw JSON object. No markdown, no explanation, no extra text."
    : ""

  // Use the most common city as the meeting city, fall back to the first one.
  const cityCount = new Map<string, number>()
  for (const c of cities) cityCount.set(c, (cityCount.get(c) ?? 0) + 1)
  const dominantCity =
    [...cityCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? cities[0] ?? "the city"

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 220,
    temperature: 0.9,
    messages: [
      {
        role: "system",
        content:
          "You name and stage IRL meetups for small friend circles. Be evocative, warm, and specific — never generic. Return only valid JSON, no markdown code fences.",
      },
      {
        role: "user",
        content:
          `A circle of ${cities.length} people share these vibes: ${sharedTags.join(", ") || "(none specific)"}.\n` +
          `Members are in: ${cities.join(", ") || "an unspecified city"}. The meetup will take place in ${dominantCity}.\n\n` +
          `Return this exact JSON shape:\n` +
          `{ "title": string, "suggested_scene": string, "scene_description": string }\n\n` +
          `title: A short, evocative name for this circle (3–5 words, no quotes, no period). Should feel like a small club name, not a venue. Examples of good shape: "Quiet Bookshop Society", "Slow Listening Club", "Morning Trail Heads". Tone should reflect the shared vibes.\n\n` +
          `suggested_scene: A specific, plausible real-world venue or activity in ${dominantCity} that matches these vibes. Be concrete — a named bookstore, a trailhead, a coffee shop, a record bar. If no perfect real venue exists, invent a plausible one with a real-sounding name and a neighborhood. Format: "Venue Name · Neighborhood" or "Venue Name, Neighborhood".\n\n` +
          `scene_description: One sentence (max 22 words) describing what they would do together at this scene. Warm, specific, second-person plural ("you all").\n\n` +
          `Only return these three keys. No other text.` +
          retryAddendum,
      },
    ],
  })

  const raw = response.choices[0]?.message?.content ?? ""
  const cleaned = stripMarkdownFences(raw)

  let parsed: unknown
  try {
    parsed = JSON.parse(cleaned)
  } catch {
    if (!retry) return callGPT4o(openai, sharedTags, cities, true)
    throw new Error(`GPT-4o returned unparseable JSON: ${raw.slice(0, 200)}`)
  }

  const p = parsed as Record<string, unknown>
  if (
    typeof p.title !== "string" || !p.title.trim() ||
    typeof p.suggested_scene !== "string" || !p.suggested_scene.trim() ||
    typeof p.scene_description !== "string" || !p.scene_description.trim()
  ) {
    if (!retry) return callGPT4o(openai, sharedTags, cities, true)
    throw new Error("GPT-4o response missing required fields.")
  }

  return {
    title: (p.title as string).trim().replace(/[.\s]+$/, ""),
    suggested_scene: (p.suggested_scene as string).trim(),
    scene_description: (p.scene_description as string).trim(),
  }
}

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

    const cleanTags = (sharedTags as unknown[])
      .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
      .slice(0, 8)
    const cleanCities = (cities as unknown[])
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      .slice(0, 8)

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const result = await callGPT4o(openai, cleanTags, cleanCities)

    return NextResponse.json(result)
  } catch (err) {
    console.error("[generate-group]", err)
    return NextResponse.json(
      { error: "Failed to generate group. Please try again." },
      { status: 500 }
    )
  }
}
