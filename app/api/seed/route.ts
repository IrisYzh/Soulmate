// POST /api/seed
// Seeds 6 demo users with placeholder photos so the browse grid is never empty.
// Idempotent: skips users whose face photo path already exists in Storage.
// Call once after setting up the database: fetch /api/seed (POST) from the browser or curl.

import { NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

const DEMO_USERS = [
  {
    name: "alex",
    facePhotoId: "237",
    spacePhotoId: "312",
    lifestyle_tags: ["artistic", "intellectual"],
    custom_tags: ["gallery hopper", "film buff"],
    ai_profile:
      "I'm always looking for the story behind things — art, people, places. My evenings usually involve a documentary or a long walk with my sketchbook. I'm convinced the best conversations happen in museums.",
  },
  {
    name: "sam",
    facePhotoId: "338",
    spacePhotoId: "325",
    lifestyle_tags: ["outdoorsy", "adventurous"],
    custom_tags: ["peak bagger", "trail cook"],
    ai_profile:
      "If I'm not outside, something has gone terribly wrong. I've camped in the rain more times than I can count and genuinely enjoy it. Looking for someone who wants to do a sunrise hike and then eat an embarrassing amount of pancakes.",
  },
  {
    name: "morgan",
    facePhotoId: "64",
    spacePhotoId: "429",
    lifestyle_tags: ["cozy", "homebody"],
    custom_tags: ["plant parent", "weekend chef"],
    ai_profile:
      "My idea of a perfect day is a long brunch, a farmers market, and cooking something ambitious for dinner. My apartment is basically a jungle at this point. I take my coffee very seriously.",
  },
  {
    name: "jordan",
    facePhotoId: "177",
    spacePhotoId: "431",
    lifestyle_tags: ["social", "foodie"],
    custom_tags: ["farmers market regular", "cocktail enthusiast"],
    ai_profile:
      "I'm the one organizing the group dinners and always discovering a new spot before it gets crowded. I think the best way to understand a city is to eat through it. Let's find the best dumpling spot together.",
  },
  {
    name: "taylor",
    facePhotoId: "91",
    spacePhotoId: "366",
    lifestyle_tags: ["minimalist", "early-bird"],
    custom_tags: ["slow mornings", "notebook collector"],
    ai_profile:
      "I wake up early on purpose and love the quiet hours before the city gets loud. My space is clean and intentional — everything has its place. I'm a deep thinker who prefers long conversations to small talk.",
  },
  {
    name: "riley",
    facePhotoId: "453",
    spacePhotoId: "392",
    lifestyle_tags: ["fitness", "traveler"],
    custom_tags: ["marathon runner", "solo traveler"],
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

export async function POST() {
  try {
    const supabase = createServerClient()
    const seeded: { name: string; userId: string }[] = []
    const skipped: string[] = []

    for (const user of DEMO_USERS) {
      const facePath = `demo/${user.name}-face.jpg`
      const spacePath = `demo/${user.name}-space.jpg`

      // Check if this demo user's face photo already exists (idempotency check)
      const { data: existingFile } = await supabase.storage
        .from("face-photos")
        .list("demo", { search: `${user.name}-face.jpg` })

      if (existingFile && existingFile.length > 0) {
        skipped.push(user.name)
        continue
      }

      // Fetch placeholder images from picsum.photos (consistent by ID)
      const [faceBytes, spaceBytes] = await Promise.all([
        fetchImageBytes(`https://picsum.photos/id/${user.facePhotoId}/400/400`),
        fetchImageBytes(`https://picsum.photos/id/${user.spacePhotoId}/600/400`),
      ])

      // Upload to Supabase Storage
      const [faceUpload, spaceUpload] = await Promise.all([
        supabase.storage.from("face-photos").upload(facePath, faceBytes, {
          contentType: "image/jpeg",
          upsert: true,
        }),
        supabase.storage.from("space-photos").upload(spacePath, spaceBytes, {
          contentType: "image/jpeg",
          upsert: true,
        }),
      ])

      if (faceUpload.error) {
        console.error(`[seed] face upload error for ${user.name}:`, faceUpload.error)
        continue
      }
      if (spaceUpload.error) {
        console.error(`[seed] space upload error for ${user.name}:`, spaceUpload.error)
        continue
      }

      // Insert user record
      const { data, error: insertError } = await supabase
        .from("users")
        .insert({
          face_photo_url: facePath,
          space_photo_url: spacePath,
          ai_profile: user.ai_profile,
          lifestyle_tags: user.lifestyle_tags,
          custom_tags: user.custom_tags,
          is_confirmed: true,
        })
        .select("id")
        .single()

      if (insertError || !data) {
        console.error(`[seed] insert error for ${user.name}:`, insertError)
        continue
      }

      seeded.push({ name: user.name, userId: data.id })
    }

    return NextResponse.json({
      seeded: seeded.length,
      skipped: skipped.length,
      users: seeded,
      skippedNames: skipped,
    })
  } catch (err) {
    console.error("[seed]", err)
    return NextResponse.json({ error: "Seed failed. Check server logs." }, { status: 500 })
  }
}
