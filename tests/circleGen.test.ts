// Tests for lib/circleGen.ts:matchCircle — the subset-based circle matcher.
//
// Invariants under test (per the spec the client landed on):
//   1. Every member of the returned circle has EVERY tag in sharedTags.
//   2. sharedTags has between 1 and 3 tags.
//   3. The matcher prefers the LARGEST defining subset that has matches.
//   4. The matcher requires at least 2 other people (total ≥ 3) — fewer
//      candidates returns null.

import { describe, it, expect } from "vitest"
import { matchCircle } from "@/lib/circleGen"
import type { LifestyleTag, UserProfile } from "@/lib/types"

function mkUser(id: string, tags: LifestyleTag[]): UserProfile {
  return {
    id,
    display_name: id,
    city: "Seattle",
    age: 28,
    face_photo_url: `demo/${id}-face.jpg`,
    space_photo_url: `demo/${id}-space.jpg`,
    ai_profile: "",
    lifestyle_tags: tags,
    custom_tags: [],
    is_confirmed: true,
    created_at: "2026-01-01T00:00:00Z",
  }
}

describe("matchCircle", () => {
  it("returns null when the user has no tags", () => {
    const me = mkUser("me", [])
    const others = [mkUser("a", ["foodie", "bookworm"])]
    expect(matchCircle(me, others)).toBeNull()
  })

  it("returns null when fewer than 2 other matches exist (need ≥3 total)", () => {
    const me = mkUser("me", ["foodie"])
    const others = [mkUser("a", ["foodie"])] // only 1 match → total of 2
    expect(matchCircle(me, others)).toBeNull()
  })

  it("returns null when no other user shares any tag", () => {
    const me = mkUser("me", ["foodie", "bookworm"])
    const others = [
      mkUser("a", ["gamer", "fitness"]),
      mkUser("b", ["traveler"]),
      mkUser("c", ["anime"]),
    ]
    expect(matchCircle(me, others)).toBeNull()
  })

  it("every member has EVERY tag in sharedTags", () => {
    const me = mkUser("me", ["foodie", "bookworm", "vegetarian"])
    const others = [
      mkUser("a", ["foodie", "bookworm", "vegetarian"]), // matches all 3
      mkUser("b", ["foodie", "bookworm"]),                // matches 2
      mkUser("c", ["foodie", "bookworm", "vegetarian"]),  // matches all 3
      mkUser("d", ["foodie"]),                            // matches 1
    ]
    const result = matchCircle(me, others)
    expect(result).not.toBeNull()
    const shared = new Set(result!.sharedTags)
    for (const m of result!.members) {
      for (const t of shared) {
        expect(m.lifestyle_tags).toContain(t)
      }
    }
  })

  it("prefers the LARGEST defining subset (3 > 2 > 1) when there are matches", () => {
    // a + c both have all 3 of my tags → size-3 subset wins
    const me = mkUser("me", ["foodie", "bookworm", "vegetarian"])
    const others = [
      mkUser("a", ["foodie", "bookworm", "vegetarian"]),
      mkUser("b", ["foodie"]),
      mkUser("c", ["foodie", "bookworm", "vegetarian"]),
    ]
    const result = matchCircle(me, others)
    expect(result).not.toBeNull()
    expect(result!.sharedTags.length).toBe(3)
    expect(result!.sharedTags.sort()).toEqual(["bookworm", "foodie", "vegetarian"])
  })

  it("falls back to a smaller subset when the larger one doesn't have ≥2 matches", () => {
    // Nobody has all 3 of my tags, but 2 people share [foodie, bookworm]
    const me = mkUser("me", ["foodie", "bookworm", "vegetarian"])
    const others = [
      mkUser("a", ["foodie", "bookworm"]),
      mkUser("b", ["foodie", "bookworm"]),
      mkUser("c", ["anime"]),
    ]
    const result = matchCircle(me, others)
    expect(result).not.toBeNull()
    expect(result!.sharedTags.length).toBe(2)
    expect(result!.sharedTags.sort()).toEqual(["bookworm", "foodie"])
  })

  it("includes every matching user (no member cap)", () => {
    const me = mkUser("me", ["foodie", "bookworm"])
    const others = Array.from({ length: 8 }, (_, i) =>
      mkUser(`u${i}`, ["foodie", "bookworm"])
    )
    const result = matchCircle(me, others)
    expect(result).not.toBeNull()
    // me + 8 others = 9 — no slice, no cap.
    expect(result!.members.length).toBe(9)
    expect(result!.members[0].id).toBe("me")
  })

  it("places the current user first in the members list", () => {
    const me = mkUser("me", ["foodie", "bookworm"])
    const others = [
      mkUser("a", ["foodie", "bookworm"]),
      mkUser("b", ["foodie", "bookworm"]),
    ]
    const result = matchCircle(me, others)
    expect(result!.members[0].id).toBe("me")
  })
})
