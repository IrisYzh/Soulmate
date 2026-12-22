// Vibes and life clues: the two kinds of tags on a profile.
//
//   1. Library vibes (users.lifestyle_tags): the AI picks 3 to 6 from the fixed
//      library of 15 below. These are the ONLY tags used to match people and
//      to build circles.
//   2. Life clues (users.custom_tags): 2 to 3 short free-form tags the AI
//      writes for one person from their two photos. They are shown on the
//      profile and on the explore card, and never take part in matching.
//
// This module has no server-only imports, so both API routes and client
// components can use it.

import type { LifestyleTag } from "./types"

export const LIFESTYLE_TAGS: readonly LifestyleTag[] = [
  "artistic", "foodie", "music-lover", "gamer", "anime",
  "bookworm", "crafting", "coffee-lover", "traveler", "outdoorsy",
  "fitness", "homebody", "vegetarian",
  "pet-parent", "lgbtq+",
]

export function isLifestyleTag(tag: unknown): tag is LifestyleTag {
  return typeof tag === "string" && (LIFESTYLE_TAGS as readonly string[]).includes(tag)
}

export interface VibeMatch {
  /** Library vibes both people have, in the other person's order. */
  shared: LifestyleTag[]
  /** shared.length */
  count: number
  /** How many library vibes the other person has. */
  of: number
}

/**
 * Match two people on library vibes only. Anything outside the library,
 * including life clues passed in by mistake, is ignored.
 */
export function matchVibes(
  mine: readonly string[] | null | undefined,
  theirs: readonly string[] | null | undefined
): VibeMatch {
  const mineSet = new Set((mine ?? []).filter(isLifestyleTag))
  const theirLib = Array.from(new Set((theirs ?? []).filter(isLifestyleTag)))
  const shared = theirLib.filter((t) => mineSet.has(t))
  return { shared, count: shared.length, of: theirLib.length }
}

// ── Life clues ───────────────────────────────────────────────

/** The AI writes at least this many. A user may delete below it. */
export const LIFE_CLUES_MIN = 2
export const LIFE_CLUES_MAX = 3
export const LIFE_CLUE_MAX_LENGTH = 28

/** Trim and collapse whitespace. Returns "" for anything unusable. */
export function cleanLifeClue(value: unknown): string {
  if (typeof value !== "string") return ""
  return value.replace(/\s+/g, " ").trim()
}

/**
 * Turn untrusted input (an AI response or a request body) into a safe list of
 * life clues: strings only, trimmed, no duplicates (case-insensitive), nothing
 * that just repeats a library vibe, nothing over the length limit, and at most
 * LIFE_CLUES_MAX of them.
 */
export function sanitizeLifeClues(input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const out: string[] = []
  const seen = new Set<string>()
  for (const raw of input) {
    const clue = cleanLifeClue(raw)
    if (!clue || clue.length > LIFE_CLUE_MAX_LENGTH) continue
    const key = clue.toLowerCase()
    if (seen.has(key)) continue
    // A clue that is really a library vibe ("foodie", "music lover") would
    // read as matchable. Leave those to lifestyle_tags.
    if (isLifestyleTag(key) || isLifestyleTag(key.replace(/ /g, "-"))) continue
    seen.add(key)
    out.push(clue)
    if (out.length >= LIFE_CLUES_MAX) break
  }
  return out
}
