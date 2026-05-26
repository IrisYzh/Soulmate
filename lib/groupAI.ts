// Server-side helper that calls GPT-4o directly to generate a circle's title
// + suggested scene + description. Used by:
//   1. lib/circleGen.ts (when creating or backfilling a candidate circle)
//   2. app/api/generate-group/route.ts (the public HTTP wrapper)
//
// Note: this module USED to wrap an internal `fetch('/api/generate-group')`
// call, which silently failed on Vercel deployments with Deployment Protection
// enabled (the internal fetch hit the SSO redirect, not the route). We now
// talk to OpenAI directly so the call works in every deploy mode.

import "server-only"
import OpenAI from "openai"
import type { GenerateGroupResponse } from "./types"

function stripMarkdownFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim()
}

async function callGPT4o(
  openai: OpenAI,
  sharedTags: string[],
  cities: string[],
  retry = false
): Promise<GenerateGroupResponse> {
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

/**
 * Generate a circle's name + venue + description from its shared vibes and
 * the cities of its members. Returns null on any failure so callers can fall
 * back to placeholder content without crashing.
 */
export async function generateGroupAI(
  sharedTags: string[],
  cities: string[]
): Promise<GenerateGroupResponse | null> {
  if (!process.env.OPENAI_API_KEY) {
    console.error("[generateGroupAI] OPENAI_API_KEY is not configured")
    return null
  }
  try {
    const cleanTags = sharedTags
      .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
      .slice(0, 8)
    const cleanCities = cities
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      .slice(0, 8)

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    return await callGPT4o(openai, cleanTags, cleanCities)
  } catch (err) {
    console.error("[generateGroupAI] OpenAI call failed:", err)
    return null
  }
}

/**
 * Pick a meeting date for a freshly-created group. Lands the meetup on the
 * upcoming weekend evening (Saturday 7:30 PM local) so the countdown always
 * has a sensible target. Deterministic for a given `from` date — no random.
 */
export function nextMeetingAt(from: Date = new Date()): Date {
  const d = new Date(from)
  // 6 = Saturday in JS getDay()
  const daysUntilSat = (6 - d.getDay() + 7) % 7 || 7
  d.setDate(d.getDate() + daysUntilSat)
  d.setHours(19, 30, 0, 0)
  return d
}
