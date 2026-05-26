// Tests for lib/groupAI.ts:nextMeetingAt — the deterministic "next Saturday
// 7:30 PM" picker used when a candidate circle is created.

import { describe, it, expect } from "vitest"
import { nextMeetingAt } from "@/lib/groupAI"

describe("nextMeetingAt", () => {
  it("always returns a Saturday at 19:30 local", () => {
    // Try a handful of weekdays
    const samples = [
      new Date(2026, 4, 18, 9, 0, 0),  // Mon
      new Date(2026, 4, 19, 14, 0, 0), // Tue
      new Date(2026, 4, 20, 22, 30, 0),// Wed
      new Date(2026, 4, 23, 5, 0, 0),  // Sat morning
    ]
    for (const from of samples) {
      const meeting = nextMeetingAt(from)
      expect(meeting.getDay()).toBe(6) // Sat
      expect(meeting.getHours()).toBe(19)
      expect(meeting.getMinutes()).toBe(30)
      expect(meeting.getSeconds()).toBe(0)
    }
  })

  it("rolls forward when 'from' is already a Saturday — no same-day meetup", () => {
    // Sat May 23 2026, 09:00. The meeting should land on the NEXT Saturday.
    const sameSat = new Date(2026, 4, 23, 9, 0, 0)
    const meeting = nextMeetingAt(sameSat)
    expect(meeting.getDay()).toBe(6)
    const daysAhead = Math.round(
      (meeting.getTime() - sameSat.getTime()) / 86_400_000
    )
    expect(daysAhead).toBe(7)
  })

  it("picks the upcoming Saturday from a Wednesday", () => {
    const wed = new Date(2026, 4, 20, 12, 0, 0) // Wed May 20
    const meeting = nextMeetingAt(wed)
    expect(meeting.getDay()).toBe(6)
    const daysAhead = Math.round(
      (meeting.getTime() - new Date(2026, 4, 20, 19, 30, 0).getTime()) / 86_400_000
    )
    expect(daysAhead).toBe(3) // Wed → Sat is 3 days
  })

  it("is deterministic — same input always produces same output", () => {
    const from = new Date(2026, 4, 21, 12, 0, 0) // Thu
    const a = nextMeetingAt(from)
    const b = nextMeetingAt(from)
    expect(a.getTime()).toBe(b.getTime())
  })
})
