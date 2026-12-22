// POST /api/seed
// Seeds 6 demo users with placeholder photos so the browse grid is never empty.
// DB-first idempotent: existing users get UPDATEd, new users get INSERTed.
//
// AUTH: gated by an ADMIN_SEED_TOKEN env var. Callers must pass it as either
//   - `Authorization: Bearer <token>` header, or
//   - `x-seed-token: <token>` header.
// In development, if ADMIN_SEED_TOKEN is unset, the guard is skipped (with a
// loud warning) so the demo flow still works locally.

import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

function isAuthorized(request: NextRequest): boolean {
  const expected = process.env.ADMIN_SEED_TOKEN?.trim()
  if (!expected) {
    if (process.env.NODE_ENV === "production") {
      // In production we hard-fail when the token isn't configured.
      return false
    }
    console.warn(
      "[seed] ADMIN_SEED_TOKEN not set — allowing request in dev. " +
      "Set ADMIN_SEED_TOKEN in .env.local before deploying."
    )
    return true
  }
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim()
  const header = request.headers.get("x-seed-token")?.trim()
  return bearer === expected || header === expected
}

const DEMO_USERS = [
  {
    name: "alex",
    display_name: "Alex",
    city: "Seattle",
    age: 28,
    facePhotoId: "237",
    spacePhotoId: "312",
    lifestyle_tags: ["artistic", "bookworm", "coffee-lover", "vegetarian"],
    custom_tags: ["sketchbook in the tote", "museum on sundays"],
    ai_profile:
      "I'm always looking for the story behind things — art, people, places. My evenings usually involve a documentary or a long walk with my sketchbook. I'm convinced the best conversations happen in museums.",
  },
  {
    name: "sam",
    display_name: "Sam",
    city: "Portland",
    age: 30,
    facePhotoId: "338",
    spacePhotoId: "325",
    lifestyle_tags: ["outdoorsy", "traveler", "fitness", "anime"],
    custom_tags: ["rain-soaked tent", "sunrise pancakes", "boots by the door"],
    ai_profile:
      "If I'm not outside, something has gone terribly wrong. I've camped in the rain more times than I can count and genuinely enjoy it. Looking for someone who wants to do a sunrise hike and then eat an embarrassing amount of pancakes.",
  },
  {
    name: "morgan",
    display_name: "Morgan",
    city: "Brooklyn",
    age: 27,
    facePhotoId: "64",
    spacePhotoId: "429",
    lifestyle_tags: ["homebody", "foodie", "pet-parent", "gamer"],
    custom_tags: ["apartment jungle", "farmers market regular"],
    ai_profile:
      "My idea of a perfect day is a long brunch, a farmers market, and cooking something ambitious for dinner. My apartment is basically a jungle at this point. I take my coffee very seriously.",
  },
  {
    name: "jordan",
    display_name: "Jordan",
    city: "Oakland",
    age: 31,
    facePhotoId: "177",
    spacePhotoId: "431",
    lifestyle_tags: ["foodie", "music-lover", "anime", "lgbtq+"],
    custom_tags: ["dumpling scout", "first at the new spot"],
    ai_profile:
      "I'm the one organizing the group dinners and always discovering a new spot before it gets crowded. I think the best way to understand a city is to eat through it. Let's find the best dumpling spot together.",
  },
  {
    name: "taylor",
    display_name: "Taylor",
    city: "Chicago",
    age: 26,
    facePhotoId: "91",
    spacePhotoId: "366",
    lifestyle_tags: ["bookworm", "fitness", "crafting", "vegetarian"],
    custom_tags: ["up before the city", "everything in its place"],
    ai_profile:
      "I wake up early on purpose and love the quiet hours before the city gets loud. My space is clean and intentional — everything has its place. I'm a deep thinker who prefers long conversations to small talk.",
  },
  {
    name: "riley",
    display_name: "Riley",
    city: "Austin",
    age: 29,
    facePhotoId: "453",
    spacePhotoId: "392",
    lifestyle_tags: ["fitness", "traveler", "outdoorsy", "coffee-lover"],
    custom_tags: ["three-country marathoner", "next trip half planned"],
    ai_profile:
      "I've run a marathon in three different countries and I'm already planning the fourth. When I'm not training I'm usually plotting my next trip or convincing friends to sign up for something ambitious. Life's too short for the same routine.",
  },
]

async function fetchImageBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to fetch image from ${url}: ${res.status}`)
  const buf = await res.arrayBuffer()
  return new Uint8Array(buf)
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { error: "Unauthorized. Pass ADMIN_SEED_TOKEN as Bearer auth or x-seed-token header." },
      { status: 401 }
    )
  }
  try {
    const supabase = createServerClient()
    const inserted: { name: string; userId: string }[] = []
    const updated: { name: string; userId: string }[] = []

    for (const user of DEMO_USERS) {
      const facePath = `demo/${user.name}-face.jpg`
      const spacePath = `demo/${user.name}-space.jpg`

      // 1. Make sure both storage files exist — only fetch + upload if missing.
      const { data: existingFaceFiles } = await supabase.storage
        .from("face-photos")
        .list("demo", { search: `${user.name}-face.jpg` })
      const { data: existingSpaceFiles } = await supabase.storage
        .from("space-photos")
        .list("demo", { search: `${user.name}-space.jpg` })

      const needFaceUpload = !existingFaceFiles || existingFaceFiles.length === 0
      const needSpaceUpload = !existingSpaceFiles || existingSpaceFiles.length === 0

      if (needFaceUpload || needSpaceUpload) {
        const [faceBytes, spaceBytes] = await Promise.all([
          needFaceUpload
            ? fetchImageBytes(`https://picsum.photos/id/${user.facePhotoId}/400/400`)
            : Promise.resolve(null),
          needSpaceUpload
            ? fetchImageBytes(`https://picsum.photos/id/${user.spacePhotoId}/600/400`)
            : Promise.resolve(null),
        ])
        const ops: Promise<unknown>[] = []
        if (faceBytes) {
          ops.push(
            supabase.storage.from("face-photos").upload(facePath, faceBytes, {
              contentType: "image/jpeg",
              upsert: true,
            })
          )
        }
        if (spaceBytes) {
          ops.push(
            supabase.storage.from("space-photos").upload(spacePath, spaceBytes, {
              contentType: "image/jpeg",
              upsert: true,
            })
          )
        }
        await Promise.all(ops)
      }

      // 2. DB-first: upsert based on whether the user row exists.
      //    Matching is done by face_photo_url since demo users have no auth ids.
      const userRow = {
        display_name: user.display_name,
        city: user.city,
        age: user.age,
        face_photo_url: facePath,
        space_photo_url: spacePath,
        ai_profile: user.ai_profile,
        lifestyle_tags: user.lifestyle_tags,
        custom_tags: user.custom_tags,
        is_confirmed: true,
      }

      const { data: existingRow } = await supabase
        .from("users")
        .select("id")
        .eq("face_photo_url", facePath)
        .maybeSingle()

      if (existingRow?.id) {
        // Row exists → refresh it with the latest demo data (tags, city, etc.)
        const { error: updateError } = await supabase
          .from("users")
          .update(userRow)
          .eq("id", existingRow.id)
        if (updateError) {
          console.error(`[seed] update error for ${user.name}:`, updateError)
          continue
        }
        updated.push({ name: user.name, userId: existingRow.id as string })
      } else {
        // Row missing → insert fresh
        const { data: insertedRow, error: insertError } = await supabase
          .from("users")
          .insert(userRow)
          .select("id")
          .single()
        if (insertError || !insertedRow) {
          console.error(`[seed] insert error for ${user.name}:`, insertError)
          continue
        }
        inserted.push({ name: user.name, userId: insertedRow.id as string })
      }
    }

    return NextResponse.json({
      inserted: inserted.length,
      updated: updated.length,
      users: [...inserted, ...updated],
    })
  } catch (err) {
    console.error("[seed]", err)
    return NextResponse.json({ error: "Seed failed. Check server logs." }, { status: 500 })
  }
}
