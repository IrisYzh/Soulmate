// Tests for lib/tagRules.ts — the antonym dedup logic and the AI prompt hint.
// These rules are the *only* defence against the AI returning conflicting
// vibes (homebody + outdoorsy), so they need real coverage.

import { describe, it, expect } from "vitest"
import { ANTONYM_PAIRS, antonymOf, dedupeAntonyms, antonymPromptHint } from "@/lib/tagRules"
import type { LifestyleTag } from "@/lib/types"

describe("antonymOf", () => {
  it("returns the partner tag when the input is in a pair", () => {
    expect(antonymOf("homebody")).toBe("outdoorsy")
    expect(antonymOf("outdoorsy")).toBe("homebody")
  })

  it("returns null when the tag has no antonym defined", () => {
    expect(antonymOf("foodie")).toBeNull()
    expect(antonymOf("bookworm")).toBeNull()
    expect(antonymOf("lgbtq+")).toBeNull()
  })
})

describe("dedupeAntonyms", () => {
  it("drops the LATER tag when both members of a pair are present", () => {
    const input: LifestyleTag[] = ["homebody", "foodie", "outdoorsy"]
    const out = dedupeAntonyms(input)
    expect(out).toEqual(["homebody", "foodie"])
  })

  it("preserves the original order for non-conflicting tags", () => {
    const input: LifestyleTag[] = ["foodie", "bookworm", "gamer", "anime"]
    expect(dedupeAntonyms(input)).toEqual(input)
  })

  it("handles the reverse order — keeps outdoorsy when it comes first", () => {
    const input: LifestyleTag[] = ["outdoorsy", "fitness", "homebody"]
    expect(dedupeAntonyms(input)).toEqual(["outdoorsy", "fitness"])
  })

  it("returns an empty array when the input is empty", () => {
    expect(dedupeAntonyms([])).toEqual([])
  })

  it("doesn't drop duplicates of the same tag (that's not its job)", () => {
    // dedupeAntonyms only handles antonyms; the upstream `new Set` handles
    // exact duplicates. Verify we don't accidentally do both.
    const input: LifestyleTag[] = ["foodie", "foodie"]
    expect(dedupeAntonyms(input)).toEqual(["foodie", "foodie"])
  })
})

describe("antonymPromptHint", () => {
  it("returns a non-empty instruction mentioning all current pairs", () => {
    const hint = antonymPromptHint()
    expect(hint.length).toBeGreaterThan(0)
    for (const [a, b] of ANTONYM_PAIRS) {
      expect(hint).toContain(a)
      expect(hint).toContain(b)
    }
  })
})
