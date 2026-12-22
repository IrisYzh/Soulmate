// POST /api/rewrite-profile
// Request body:  { target: "soul" | "clues" }
// Response:      { profile: string }  or  { life_clues: string[] }
//
// Asks GPT-4o to rewrite ONE part of the signed-in user's profile from the two
// photos they already uploaded, so they don't have to re-shoot. The new value
// is saved straight away and returned.
//
//   soul  → users.ai_profile   (the self-introduction)
//   clues → users.custom_tags  (life clues; display-only, never matched)
//
// Library vibes (lifestyle_tags) are deliberately not rewritable here: they
// drive matching and circles, so they only change through an explicit edit on
// the Me page or a full re-shoot.

import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"
import { signedPhotoUrl } from "@/lib/storage"
import { rewriteLifeClues, rewriteSoul } from "@/lib/profileAI"
import { sanitizeLifeClues } from "@/lib/vibes"

// Long enough for GPT-4o to fetch the photos, short enough not to linger.
const SIGNED_URL_TTL = 600

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 })
    }

    const body = await request.json().catch(() => ({}))
    const target = (body as { target?: unknown }).target
    if (target !== "soul" && target !== "clues") {
      return NextResponse.json(
        { error: 'target must be "soul" or "clues".' },
        { status: 400 }
      )
    }

    const supabase = createServerClient()
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("face_photo_url, space_photo_url, ai_profile, custom_tags")
      .eq("id", user.id)
      .eq("is_confirmed", true)
      .maybeSingle()

    if (profileError) {
      console.error("[rewrite-profile] profile lookup failed:", profileError)
      return NextResponse.json({ error: "Could not load your profile." }, { status: 500 })
    }
    if (!profile?.face_photo_url || !profile?.space_photo_url) {
      return NextResponse.json(
        { error: "Upload your two photos first." },
        { status: 400 }
      )
    }

    // Fresh signed URLs right before the GPT-4o call — never reuse old ones.
    const [facePhotoUrl, spacePhotoUrl] = await Promise.all([
      signedPhotoUrl(supabase, "face-photos", profile.face_photo_url, SIGNED_URL_TTL, "rewrite — face"),
      signedPhotoUrl(supabase, "space-photos", profile.space_photo_url, SIGNED_URL_TTL, "rewrite — space"),
    ])
    if (!facePhotoUrl || !spacePhotoUrl) {
      return NextResponse.json(
        { error: "Could not access your photos. Try re-shooting them." },
        { status: 500 }
      )
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

    if (target === "soul") {
      const next = await rewriteSoul(openai, facePhotoUrl, spacePhotoUrl, profile.ai_profile ?? "")
      const { error } = await supabase.from("users").update({ ai_profile: next }).eq("id", user.id)
      if (error) {
        console.error("[rewrite-profile] soul save failed:", error)
        return NextResponse.json({ error: "Failed to save the new intro." }, { status: 500 })
      }
      return NextResponse.json({ profile: next })
    }

    const current = sanitizeLifeClues(profile.custom_tags)
    const next = await rewriteLifeClues(openai, facePhotoUrl, spacePhotoUrl, current)
    const { error } = await supabase.from("users").update({ custom_tags: next }).eq("id", user.id)
    if (error) {
      console.error("[rewrite-profile] clues save failed:", error)
      return NextResponse.json({ error: "Failed to save the new life clues." }, { status: 500 })
    }
    return NextResponse.json({ life_clues: next })
  } catch (err) {
    console.error("[rewrite-profile]", err)
    return NextResponse.json(
      { error: "Couldn't rewrite that right now. Please try again." },
      { status: 500 }
    )
  }
}
