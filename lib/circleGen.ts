// Circle generation helper — runs the subset-based matcher + AI scene + insert.
// Called when a user needs a candidate circle (currently from /browse).
//
// Algorithm (matches the spec the user landed on):
//   - Pick the largest 1–3 subset of the user's lifestyle tags such that at
//     least one other user has ALL those tags.
//   - Group composition = current user + up to 4 other matched users.
//   - shared_tags = the chosen subset (guaranteed present in every member).
//   - The created group lands with member_ids = composition, joined_ids = []
//     (no one has confirmed joining yet — it's a candidate suggestion).

import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import type { LifestyleTag, UserProfile } from "./types"
import { generateGroupAI, nextMeetingAt } from "./groupAI"

function subsetsOfSize<T>(arr: T[], size: number): T[][] {
  if (size === 0) return [[]]
  if (arr.length < size) return []
  if (arr.length === size) return [arr.slice()]
  const [head, ...rest] = arr
  return [
    ...subsetsOfSize(rest, size - 1).map((s) => [head, ...s]),
    ...subsetsOfSize(rest, size),
  ]
}

interface MatchResult {
  sharedTags: LifestyleTag[]
  members: UserProfile[]
}

type Pick_ = { subset: LifestyleTag[]; matches: UserProfile[] }

/** A circle needs at least this many members total (current user + N others). */
const MIN_CIRCLE_SIZE = 3

export function matchCircle(me: UserProfile, others: UserProfile[]): MatchResult | null {
  const myTags = me.lifestyle_tags
  if (myTags.length === 0) return null

  let bestPick: Pick_ | null = null
  for (const size of [3, 2, 1]) {
    if (size > myTags.length) continue
    let bestForSize: Pick_ | null = null
    for (const subset of subsetsOfSize(myTags, size)) {
      const matches = others.filter((u) =>
        subset.every((t) => u.lifestyle_tags.includes(t))
      )
      // Need at least (MIN_CIRCLE_SIZE - 1) other people who all carry the
      // full subset — otherwise the circle is too small to be interesting.
      if (
        matches.length >= MIN_CIRCLE_SIZE - 1 &&
        (!bestForSize || matches.length > bestForSize.matches.length)
      ) {
        bestForSize = { subset, matches }
      }
    }
    if (bestForSize) {
      bestPick = bestForSize
      break
    }
  }
  if (!bestPick) return null

  return {
    sharedTags: [...bestPick.subset].sort() as LifestyleTag[],
    // No cap on circle size — let every matching user in.
    members: [me, ...bestPick.matches],
  }
}

/**
 * If a group was inserted before the AI call succeeded (or the AI returned
 * nothing), its `title` / `suggested_scene` / `scene_description` end up empty.
 * This helper re-runs the AI for that group and updates the row in place.
 * Returns the fresh AI fields whether or not the DB update succeeded.
 *
 * Idempotent: if the group already has all three AI fields filled, it's a no-op.
 */
export async function backfillCircleAI(
  supabase: SupabaseClient,
  group: {
    id: string
    shared_tags: string[]
    member_ids: string[]
    title: string | null
    suggested_scene: string
    scene_description: string
  }
): Promise<{ title: string | null; suggested_scene: string; scene_description: string }> {
  const current = {
    title: group.title,
    suggested_scene: group.suggested_scene,
    scene_description: group.scene_description,
  }
  if (group.title && group.suggested_scene && group.scene_description) {
    return current
  }

  // Gather member cities for the AI prompt
  const { data: rows } = await supabase
    .from("users")
    .select("city")
    .in("id", group.member_ids)
  const cities = (rows ?? [])
    .map((r) => r.city as string | null)
    .filter((c): c is string => Boolean(c))

  const ai = await generateGroupAI(group.shared_tags as LifestyleTag[], cities)
  if (!ai) {
    console.warn(`[backfillCircleAI] AI returned null for group ${group.id} — leaving fields as-is`)
    return current
  }

  const { error } = await supabase
    .from("groups")
    .update({
      title: ai.title,
      suggested_scene: ai.suggested_scene,
      scene_description: ai.scene_description,
    })
    .eq("id", group.id)
  if (error) {
    console.error(`[backfillCircleAI] update failed for group ${group.id}:`, error)
    return current
  }

  return {
    title: ai.title,
    suggested_scene: ai.suggested_scene,
    scene_description: ai.scene_description,
  }
}

/**
 * Ensure the user has at least one candidate circle (in member_ids but NOT in
 * joined_ids). If they already have one, this is a no-op. Otherwise it runs
 * the matcher + AI generation + insert.
 *
 * Returns the candidate group id if one exists or was created, null otherwise
 * (e.g. user has no tags, or no other users to match with).
 */
export async function ensureCandidateCircle(
  supabase: SupabaseClient,
  userId: string
): Promise<string | null> {
  // 1. Does the user already have any candidate circle?
  //    Candidate = member of the composition but not yet in joined_ids.
  const { data: candidateRows } = await supabase
    .from("groups")
    .select("id, member_ids, joined_ids, shared_tags, title, suggested_scene, scene_description")
    .contains("member_ids", [userId])
    .limit(20)

  type CandidateRow = {
    id: string
    member_ids: string[]
    joined_ids: string[]
    shared_tags: string[]
    title: string | null
    suggested_scene: string
    scene_description: string
  }
  const candidates = (candidateRows ?? []) as CandidateRow[]

  const existingCandidate = candidates.find(
    (g) => !(g.joined_ids ?? []).includes(userId)
  )
  if (existingCandidate) {
    // Lazy backfill: if the original AI call failed when this group was
    // created, fill in the missing fields now.
    await backfillCircleAI(supabase, existingCandidate)
    return existingCandidate.id
  }

  // 2. No candidate — generate one.
  const { data: me } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .eq("is_confirmed", true)
    .single<UserProfile>()
  if (!me) return null

  const { data: othersRaw } = await supabase
    .from("users")
    .select("*")
    .eq("is_confirmed", true)
    .neq("id", userId)
  const others = (othersRaw ?? []) as UserProfile[]

  const match = matchCircle(me, others)
  if (!match) return null

  // ── Reuse pass ──────────────────────────────────────────────
  // Before creating a brand-new circle, look for an EXISTING circle with the
  // exact same shared_tags this user isn't already in. If found, add the user
  // to that circle's member_ids instead of inserting a near-duplicate.
  //
  // Previously every new user triggered a fresh INSERT, which is why a
  // handful of "anchor" users ended up appearing in 7–8 nearly-identical
  // circles. The reuse pass collapses those into stable shared circles.
  const { data: candidatesForReuse } = await supabase
    .from("groups")
    .select("id, member_ids, shared_tags")
    .contains("shared_tags", match.sharedTags)
    .limit(50)

  const reusable = (candidatesForReuse ?? []).find((g) => {
    const tags = (g.shared_tags as string[]) ?? []
    const members = (g.member_ids as string[]) ?? []
    const sameTags =
      tags.length === match.sharedTags.length &&
      match.sharedTags.every((t) => tags.includes(t))
    const notMember = !members.includes(userId)
    return sameTags && notMember
  })

  if (reusable) {
    const newMembers = [...(reusable.member_ids as string[]), userId]
    const { error: updateErr } = await supabase
      .from("groups")
      .update({ member_ids: newMembers })
      .eq("id", reusable.id)
    if (!updateErr) return reusable.id as string
    console.error("[ensureCandidateCircle] reuse-update failed, falling through to INSERT:", updateErr)
  }

  // ── Create new circle ───────────────────────────────────────
  const cities = match.members
    .map((m) => m.city)
    .filter((c): c is string => Boolean(c))

  const ai = await generateGroupAI(match.sharedTags, cities)
  const title = ai?.title ?? "Your circle"
  const suggestedScene = ai?.suggested_scene ?? ""
  const sceneDescription = ai?.scene_description ?? ""
  const meetingAt = nextMeetingAt().toISOString()

  // Just-in-time re-check before INSERT to narrow the TOCTOU window between
  // the candidate check above and the insert below. If a parallel request beat
  // us to it, reuse that group instead of creating a duplicate.
  const { data: raceRows } = await supabase
    .from("groups")
    .select("id, joined_ids")
    .contains("member_ids", [userId])
    .limit(20)
  const raceWinner = (raceRows ?? []).find(
    (g) => !((g.joined_ids as string[]) ?? []).includes(userId)
  )
  if (raceWinner) return raceWinner.id as string

  const { data: inserted, error } = await supabase
    .from("groups")
    .insert({
      member_ids: match.members.map((m) => m.id),
      joined_ids: [],
      shared_tags: match.sharedTags,
      title,
      suggested_scene: suggestedScene,
      scene_description: sceneDescription,
      meeting_at: meetingAt,
    })
    .select("id")
    .single()

  if (error || !inserted) {
    console.error("[ensureCandidateCircle] insert failed:", error)
    return null
  }

  // BUG-02: even with the just-in-time check, two simultaneous requests can
  // both pass it and both INSERT (Supabase has no transactions over the JS
  // client and there's no unique constraint on member_ids). Post-INSERT
  // cleanup: if multiple candidate circles now exist for this user, keep the
  // oldest and delete the rest. Returns the surviving id.
  const { data: postRows } = await supabase
    .from("groups")
    .select("id, joined_ids, created_at")
    .contains("member_ids", [userId])
  const stillCandidates = ((postRows ?? []) as {
    id: string; joined_ids: string[]; created_at: string
  }[]).filter((g) => !(g.joined_ids ?? []).includes(userId))

  if (stillCandidates.length > 1) {
    stillCandidates.sort((a, b) => a.created_at.localeCompare(b.created_at))
    const keep = stillCandidates[0]
    const toDelete = stillCandidates.slice(1).map((g) => g.id)
    console.warn(
      `[ensureCandidateCircle] race created ${stillCandidates.length} duplicate ` +
      `candidates for user ${userId}; keeping ${keep.id}, deleting ${toDelete.length} extra(s).`
    )
    await supabase.from("groups").delete().in("id", toDelete)
    return keep.id
  }

  return inserted.id as string
}

/**
 * Eagerly create any new circles that this user enables.
 *
 * When a user finishes onboarding (or updates their vibes), some sets of
 * shared tags may have just crossed the 3-member threshold. Walk every 1–3
 * subset of the user's tags; if at least MIN_CIRCLE_SIZE users (including
 * this one) carry the full subset AND no existing circle has exactly those
 * shared_tags, insert a new circle with all those users in member_ids.
 *
 * AI title / scene fields are left blank — `backfillCircleAI` will fill them
 * the first time someone views the circle, so this call stays fast.
 */
export async function discoverNewCircles(
  supabase: SupabaseClient,
  userId: string
): Promise<string[]> {
  const { data: me } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .eq("is_confirmed", true)
    .single<UserProfile>()
  if (!me || me.lifestyle_tags.length === 0) return []

  const { data: othersRaw } = await supabase
    .from("users")
    .select("*")
    .eq("is_confirmed", true)
    .neq("id", userId)
  const others = (othersRaw ?? []) as UserProfile[]

  // Snapshot existing circles' shared_tags so we don't insert a duplicate.
  // Normalise both sides by sorting + joining so order doesn't trip us up.
  const { data: existingGroups } = await supabase
    .from("groups")
    .select("shared_tags")
  const tagKey = (tags: string[]) => [...tags].sort().join("|")
  const existingTagKeys = new Set(
    (existingGroups ?? []).map((g) => tagKey((g.shared_tags as string[]) ?? []))
  )

  const pool = [me, ...others]
  const createdIds: string[] = []

  for (const size of [3, 2, 1]) {
    if (size > me.lifestyle_tags.length) continue
    for (const subset of subsetsOfSize(me.lifestyle_tags, size)) {
      const key = tagKey(subset)
      if (existingTagKeys.has(key)) continue

      const matching = pool.filter((u) =>
        subset.every((t) => u.lifestyle_tags.includes(t))
      )
      if (matching.length < MIN_CIRCLE_SIZE) continue

      const sortedSubset = [...subset].sort()
      const { data: inserted, error } = await supabase
        .from("groups")
        .insert({
          member_ids: matching.map((u) => u.id),
          joined_ids: [],
          shared_tags: sortedSubset,
          title: null,
          suggested_scene: "",
          scene_description: "",
          meeting_at: nextMeetingAt().toISOString(),
        })
        .select("id")
        .single()

      if (error || !inserted) {
        console.error(
          `[discoverNewCircles] insert failed for tags ${sortedSubset.join(",")}:`,
          error
        )
        continue
      }
      createdIds.push(inserted.id as string)
      // Track the new key so a later subset in the same loop doesn't
      // re-insert the same circle (shouldn't happen with distinct subsets,
      // but cheap insurance).
      existingTagKeys.add(key)
    }
  }

  if (createdIds.length > 0) {
    console.log(
      `[discoverNewCircles] user ${userId} enabled ${createdIds.length} new circle(s): ${createdIds.join(", ")}`
    )
  }
  return createdIds
}
