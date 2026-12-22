// Server-side GPT-4o calls that rewrite ONE part of an existing profile from
// the user's two saved photos, without a new upload:
//
//   rewriteSoul       → a fresh self-introduction (users.ai_profile)
//   rewriteLifeClues  → a fresh set of life clues  (users.custom_tags)
//
// The full first-time generation (intro + library vibes + life clues in one
// call) lives in app/api/generate-profile/route.ts. The wording here mirrors
// that prompt so a rewrite reads like the original.

import "server-only"
import OpenAI from "openai"
import {
  LIFESTYLE_TAGS, LIFE_CLUES_MIN, LIFE_CLUES_MAX, LIFE_CLUE_MAX_LENGTH,
  sanitizeLifeClues,
} from "./vibes"

export function stripMarkdownFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim()
}

/** How the two photos are described to the model. Shared with generate-profile. */
export const PHOTO_BRIEF =
  `Photo 1 ("you") shows the user — could be a portrait, OR them doing something they love (cooking, climbing, painting, gaming, anywhere they're in their element). Read their look + activity + setting for clues about personality and interests.\n\n` +
  `Photo 2 ("your world") shows a place that captures their vibe — could be their bedroom or living space, a favourite café, a trail, a workshop, an outdoor spot. Read the props, light, and arrangement for clues about taste and lifestyle.`

/** The self-introduction rules. Shared with generate-profile. */
export const SOUL_RULES =
  `2-3 sentences written as if the person is introducing themselves. Use "I" and "my". Be warm, playful, and conversational — like a real person, not an analyst. Feel free to include 1-2 relevant emojis. Cover what they care about, how they spend their time, or the kind of person they are.`

/** The life clue rules. Shared with generate-profile. */
export const LIFE_CLUE_RULES =
  `write ${LIFE_CLUES_MIN}-${LIFE_CLUES_MAX} short "life clues": small, specific details you can actually see in the photos that only this person would have. ` +
  `Each one is 2-4 words, lowercase, at most ${LIFE_CLUE_MAX_LENGTH} characters, no emojis, no hashtags, no trailing period. ` +
  `Good examples: "one lamp past midnight", "books against records", "fat orange cat", "leica on the desk". ` +
  `They are NOT categories: never repeat or reword an item from this list: ${LIFESTYLE_TAGS.join(", ")}. ` +
  `Never guess at sensitive traits (health, religion, ethnicity, sexuality, money). Describe objects, habits and scenes only.`

function photoParts(facePhotoUrl: string, spacePhotoUrl: string) {
  return [
    { type: "image_url" as const, image_url: { url: facePhotoUrl, detail: "low" as const } },
    { type: "image_url" as const, image_url: { url: spacePhotoUrl, detail: "low" as const } },
  ]
}

async function askForJson(
  openai: OpenAI,
  facePhotoUrl: string,
  spacePhotoUrl: string,
  system: string,
  text: string,
  maxTokens: number
): Promise<Record<string, unknown> | null> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: maxTokens,
    temperature: 0.9,
    messages: [
      { role: "system", content: system },
      { role: "user", content: [...photoParts(facePhotoUrl, spacePhotoUrl), { type: "text", text }] },
    ],
  })
  const raw = response.choices[0]?.message?.content ?? ""
  try {
    const parsed = JSON.parse(stripMarkdownFences(raw))
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

const RETRY_ADDENDUM = " Return ONLY the raw JSON object. No markdown, no explanation, no extra text."

/** Write a new self-introduction that takes a different angle from the current one. */
export async function rewriteSoul(
  openai: OpenAI,
  facePhotoUrl: string,
  spacePhotoUrl: string,
  currentProfile: string
): Promise<string> {
  for (const retry of [false, true]) {
    const parsed = await askForJson(
      openai, facePhotoUrl, spacePhotoUrl,
      "You are helping create fun, casual dating app profiles. Write in first-person perspective using 'I' and 'my'. Return only valid JSON with no markdown code fences or extra text.",
      `Look at these two photos and write a NEW dating app self-introduction for the person they show.\n\n` +
        `${PHOTO_BRIEF}\n\n` +
        `Their current introduction is below. Write a different one: pick up on other details in the photos and open with a different angle. Do not reuse its sentences.\n` +
        `"""${currentProfile.slice(0, 600)}"""\n\n` +
        `Return this exact JSON shape:\n{ "profile": string }\n\n` +
        `profile: ${SOUL_RULES}\n\n` +
        `Only return this one key. No other text.` +
        (retry ? RETRY_ADDENDUM : ""),
      300
    )
    const profile = typeof parsed?.profile === "string" ? parsed.profile.trim() : ""
    if (profile) return profile
  }
  throw new Error("GPT-4o did not return a usable introduction.")
}

/** Write a new set of life clues, avoiding the ones the user already has. */
export async function rewriteLifeClues(
  openai: OpenAI,
  facePhotoUrl: string,
  spacePhotoUrl: string,
  currentClues: string[]
): Promise<string[]> {
  const avoid = currentClues.length
    ? `They already have these, so write different ones: ${currentClues.map((c) => `"${c}"`).join(", ")}.\n\n`
    : ""
  for (const retry of [false, true]) {
    const parsed = await askForJson(
      openai, facePhotoUrl, spacePhotoUrl,
      "You notice small, specific details in photos and describe them in a few plain words. Return only valid JSON with no markdown code fences or extra text.",
      `Look at these two photos of one person.\n\n` +
        `${PHOTO_BRIEF}\n\n` +
        avoid +
        `Return this exact JSON shape:\n{ "life_clues": string[] }\n\n` +
        `life_clues: ${LIFE_CLUE_RULES}\n\n` +
        `Only return this one key. No other text.` +
        (retry ? RETRY_ADDENDUM : ""),
      160
    )
    const clues = sanitizeLifeClues(parsed?.life_clues)
    if (clues.length >= LIFE_CLUES_MIN) return clues
  }
  throw new Error("GPT-4o did not return usable life clues.")
}
