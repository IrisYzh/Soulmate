// Vibe tag relationship rules.
// Single source of truth — imported by the AI route + the client editors.

import type { LifestyleTag } from "./types"

/**
 * Mutually-exclusive vibe pairs. Picking one should automatically un-pick
 * the other (in the client) and the AI is told not to select both.
 *
 * Keep this list minimal — only add pairs that are genuinely opposites,
 * not just unusual combinations.
 */
export const ANTONYM_PAIRS: ReadonlyArray<[LifestyleTag, LifestyleTag]> = [
  ["homebody", "outdoorsy"],
]

/** Returns the antonym of a given tag, if any. */
export function antonymOf(tag: LifestyleTag): LifestyleTag | null {
  for (const [a, b] of ANTONYM_PAIRS) {
    if (a === tag) return b
    if (b === tag) return a
  }
  return null
}

/**
 * Given a list of tags, drop any tag that conflicts with an earlier-positioned
 * tag in the same list. The first occurrence wins — useful when the AI returns
 * both members of a pair (we keep whichever it ranked first).
 */
export function dedupeAntonyms(tags: LifestyleTag[]): LifestyleTag[] {
  const out: LifestyleTag[] = []
  for (const tag of tags) {
    const collides = ANTONYM_PAIRS.some(([a, b]) => {
      if (a === tag) return out.includes(b)
      if (b === tag) return out.includes(a)
      return false
    })
    if (!collides) out.push(tag)
  }
  return out
}

/**
 * Human-readable instruction string injected into the GPT-4o prompt so the
 * model knows about the constraints up-front (instead of relying purely on
 * post-processing).
 */
export function antonymPromptHint(): string {
  if (ANTONYM_PAIRS.length === 0) return ""
  const pairs = ANTONYM_PAIRS
    .map(([a, b]) => `"${a}" / "${b}"`)
    .join("; ")
  return `Never select both members of an opposing pair: ${pairs}. Pick whichever fits better based on the photos.`
}
