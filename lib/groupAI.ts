// Server-side helper: call the AI to generate a circle's title + scene given
// the shared lifestyle tags + members' cities. Used when creating new groups
// (group/page.tsx) so the rendered UI stays free of hardcoded strings.
//
// Note: this is a server-only module. It uses fetch() against the in-app API
// route which itself talks to OpenAI, so the OPENAI_API_KEY stays server-side.

import "server-only"
import type { GenerateGroupResponse } from "./types"

export async function generateGroupAI(
  sharedTags: string[],
  cities: string[]
): Promise<GenerateGroupResponse | null> {
  try {
    const baseUrl =
      process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")

    const res = await fetch(`${baseUrl}/api/generate-group`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sharedTags, cities }),
      cache: "no-store",
    })
    if (!res.ok) {
      console.error("[generateGroupAI] non-200", res.status, await res.text().catch(() => ""))
      return null
    }
    return (await res.json()) as GenerateGroupResponse
  } catch (err) {
    console.error("[generateGroupAI] fetch failed", err)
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
