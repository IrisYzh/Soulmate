// Tests for lib/vibes.ts — the rule that only library vibes take part in
// matching, and the clean-up applied to AI-written or user-written life clues.

import { describe, it, expect } from "vitest"
import {
  LIFESTYLE_TAGS, LIFE_CLUES_MAX, LIFE_CLUE_MAX_LENGTH,
  isLifestyleTag, matchVibes, sanitizeLifeClues,
} from "@/lib/vibes"

describe("LIFESTYLE_TAGS", () => {
  it("is the fixed library of 15", () => {
    expect(LIFESTYLE_TAGS).toHaveLength(15)
    expect(new Set(LIFESTYLE_TAGS).size).toBe(15)
  })

  it("isLifestyleTag accepts library tags only", () => {
    expect(isLifestyleTag("bookworm")).toBe(true)
    expect(isLifestyleTag("fat orange cat")).toBe(false)
    expect(isLifestyleTag(42)).toBe(false)
  })
})

describe("matchVibes", () => {
  it("counts shared library vibes against the other person's total", () => {
    const m = matchVibes(
      ["bookworm", "foodie", "homebody"],
      ["foodie", "bookworm", "anime", "gamer", "fitness"]
    )
    expect(m.shared).toEqual(["foodie", "bookworm"])
    expect(m.count).toBe(2)
    expect(m.of).toBe(5)
  })

  it("never matches on life clues, even when both people have the same one", () => {
    const m = matchVibes(
      ["bookworm", "fat orange cat"],
      ["foodie", "fat orange cat"]
    )
    expect(m.shared).toEqual([])
    expect(m.count).toBe(0)
    expect(m.of).toBe(1)
  })

  it("handles empty and missing lists", () => {
    expect(matchVibes([], ["foodie"])).toEqual({ shared: [], count: 0, of: 1 })
    expect(matchVibes(null, undefined)).toEqual({ shared: [], count: 0, of: 0 })
  })

  it("ignores duplicates in the other person's list", () => {
    const m = matchVibes(["foodie"], ["foodie", "foodie", "anime"])
    expect(m.count).toBe(1)
    expect(m.of).toBe(2)
  })
})

describe("sanitizeLifeClues", () => {
  it("trims, collapses whitespace and keeps order", () => {
    expect(sanitizeLifeClues(["  one lamp   past midnight ", "leica on the desk"]))
      .toEqual(["one lamp past midnight", "leica on the desk"])
  })

  it("drops non-strings, empties and case-insensitive duplicates", () => {
    expect(sanitizeLifeClues(["Fat orange cat", "fat ORANGE cat", "", 7, null, "  "]))
      .toEqual(["Fat orange cat"])
  })

  it("drops clues that are really library vibes", () => {
    expect(sanitizeLifeClues(["foodie", "Music Lover", "pet-parent", "vinyl on the floor"]))
      .toEqual(["vinyl on the floor"])
  })

  it("drops clues over the length limit", () => {
    const long = "x".repeat(LIFE_CLUE_MAX_LENGTH + 1)
    const ok = "y".repeat(LIFE_CLUE_MAX_LENGTH)
    expect(sanitizeLifeClues([long, ok])).toEqual([ok])
  })

  it("caps the list at the maximum", () => {
    const out = sanitizeLifeClues(["a b", "c d", "e f", "g h", "i j"])
    expect(out).toHaveLength(LIFE_CLUES_MAX)
    expect(out).toEqual(["a b", "c d", "e f"])
  })

  it("returns an empty list for anything that is not an array", () => {
    expect(sanitizeLifeClues(undefined)).toEqual([])
    expect(sanitizeLifeClues("fat orange cat")).toEqual([])
    expect(sanitizeLifeClues({ 0: "x" })).toEqual([])
  })
})
