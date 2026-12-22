// Tests for components/sphere/tokens.ts — display label mapping, deterministic
// group accent hashing, and the generic hashIndex helper.

import { describe, it, expect } from "vitest"
import { tagLabel, groupAccent, hashIndex, sphereFor, SPHERE_PALETTE } from "@/components/sphere/tokens"

describe("tagLabel", () => {
  it("converts kebab-case to spaces by default", () => {
    expect(tagLabel("music-lover")).toBe("music lover")
    expect(tagLabel("pet-parent")).toBe("pet parent")
    expect(tagLabel("coffee-lover")).toBe("coffee lover")
  })

  it("preserves single-word tags unchanged", () => {
    expect(tagLabel("foodie")).toBe("foodie")
    expect(tagLabel("anime")).toBe("anime")
  })

  it("respects the special-case map (LGBTQ+ stays uppercase)", () => {
    expect(tagLabel("lgbtq+")).toBe("LGBTQ+")
  })

  it("falls back to the input for an unknown tag", () => {
    expect(tagLabel("not-a-real-tag")).toBe("not a real tag")
  })
})

describe("groupAccent", () => {
  it("is deterministic for a given id — same input, same swatch", () => {
    const a = groupAccent("circle-abc-123")
    const b = groupAccent("circle-abc-123")
    expect(a).toEqual(b)
  })

  it("returns one of the curated palette swatches", () => {
    const ids = ["a", "b", "c", "d", "e", "f", "long-uuid-here-1234567890"]
    for (const id of ids) {
      const swatch = groupAccent(id)
      expect(swatch).toHaveProperty("bg")
      expect(swatch).toHaveProperty("ink")
      // bg should be a hex string
      expect(swatch.bg).toMatch(/^#[0-9A-Fa-f]{6}$/)
    }
  })

  it("handles null/undefined/empty id without crashing", () => {
    expect(() => groupAccent(null)).not.toThrow()
    expect(() => groupAccent(undefined)).not.toThrow()
    expect(() => groupAccent("")).not.toThrow()
  })
})

describe("hashIndex", () => {
  it("returns a value in [0, mod)", () => {
    for (const id of ["a", "abc", "long-string-here"]) {
      for (const mod of [1, 4, 7, 100]) {
        const result = hashIndex(id, mod)
        expect(result).toBeGreaterThanOrEqual(0)
        expect(result).toBeLessThan(mod)
      }
    }
  })

  it("is stable — repeated calls give the same answer", () => {
    expect(hashIndex("hello", 10)).toBe(hashIndex("hello", 10))
  })
})

describe("sphereFor", () => {
  it("returns a valid swatch for every known tag", () => {
    const knownTags = [
      "artistic", "foodie", "music-lover", "gamer", "anime",
      "bookworm", "crafting", "coffee-lover", "traveler", "outdoorsy",
      "fitness", "homebody", "vegetarian", "pet-parent", "lgbtq+",
    ]
    for (const tag of knownTags) {
      const swatch = sphereFor(tag)
      expect(swatch.bg).toMatch(/^#[0-9A-Fa-f]{6}$/)
      expect(swatch.ink).toMatch(/^#[0-9A-Fa-f]{6}$/)
    }
  })

  it("falls back to the kiwi swatch for an unknown tag", () => {
    expect(sphereFor("not-a-tag")).toEqual(SPHERE_PALETTE.kiwi)
  })
})
