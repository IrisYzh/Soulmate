// PATCH /api/profile — updates the current user's editable fields.
// Body (any subset):
//   { aiProfile?: string, lifestyleTags?: LifestyleTag[], lifeClues?: string[],
//     displayName?: string, city?: string, age?: number }

import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"
import { discoverNewCircles } from "@/lib/circleGen"
import type { LifestyleTag } from "@/lib/types"
import { LIFESTYLE_TAGS, LIFE_CLUES_MAX, sanitizeLifeClues } from "@/lib/vibes"

const ALLOWED_TAGS: readonly LifestyleTag[] = LIFESTYLE_TAGS

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))
  const { aiProfile, lifestyleTags, lifeClues, displayName, city, age } = body as {
    aiProfile?: string
    lifestyleTags?: string[]
    lifeClues?: unknown
    displayName?: string
    city?: string
    age?: number
  }

  const update: Record<string, unknown> = {}

  if (aiProfile !== undefined) {
    if (!aiProfile.trim()) {
      return NextResponse.json({ error: "aiProfile cannot be empty." }, { status: 400 })
    }
    update.ai_profile = aiProfile.trim()
  }

  if (lifestyleTags !== undefined) {
    if (!Array.isArray(lifestyleTags)) {
      return NextResponse.json({ error: "lifestyleTags must be an array." }, { status: 400 })
    }
    const cleaned = Array.from(
      new Set(
        lifestyleTags.filter((t): t is LifestyleTag => ALLOWED_TAGS.includes(t as LifestyleTag))
      )
    )
    if (cleaned.length < 3 || cleaned.length > 6) {
      return NextResponse.json(
        { error: "Pick between 3 and 6 vibes from the supported list." },
        { status: 400 }
      )
    }
    update.lifestyle_tags = cleaned
  }

  // Life clues are free-form and display-only: saving them never touches
  // circles or matching. An empty list is allowed (the user deleted them all).
  if (lifeClues !== undefined) {
    if (!Array.isArray(lifeClues)) {
      return NextResponse.json({ error: "lifeClues must be an array." }, { status: 400 })
    }
    if (lifeClues.length > LIFE_CLUES_MAX) {
      return NextResponse.json(
        { error: `Keep at most ${LIFE_CLUES_MAX} life clues.` },
        { status: 400 }
      )
    }
    update.custom_tags = sanitizeLifeClues(lifeClues)
  }

  if (displayName !== undefined) update.display_name = displayName.trim() || null
  if (city !== undefined) update.city = city.trim() || null
  if (age !== undefined) {
    if (typeof age !== "number" || !Number.isFinite(age) || age < 13 || age > 120) {
      return NextResponse.json({ error: "age must be a number between 13 and 120." }, { status: 400 })
    }
    update.age = Math.floor(age)
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 })
  }

  const supabase = createServerClient()
  const { error } = await supabase.from("users").update(update).eq("id", user.id)

  if (error) {
    console.error("[profile PATCH]", error)
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 })
  }

  // If lifestyle tags changed, wipe the user's candidate circles (those they
  // were matched into but haven't joined). Next visit to /browse will run the
  // matcher + AI again based on the new tags. Joined circles are left alone —
  // changing your vibes doesn't kick you out of a chat you already entered.
  if (lifestyleTags !== undefined) {
    const { data: candidates } = await supabase
      .from("groups")
      .select("id, joined_ids")
      .contains("member_ids", [user.id])
    const toDelete = (candidates ?? [])
      .filter((g) => !((g.joined_ids as string[]) ?? []).includes(user.id))
      .map((g) => g.id as string)
    if (toDelete.length > 0) {
      await supabase.from("groups").delete().in("id", toDelete)
    }

    // After re-tagging, discover any newly viable circles the user enables.
    // Non-fatal: failures are logged but don't block the PATCH response.
    try {
      await discoverNewCircles(supabase, user.id)
    } catch (err) {
      console.error("[profile PATCH] discoverNewCircles failed (non-fatal):", err)
    }
  }

  return NextResponse.json({ ok: true })
}
