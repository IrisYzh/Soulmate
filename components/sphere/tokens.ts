// Sphere design tokens — mirrors style-sphere.jsx from the design handoff.

export const SPHERE_BG = "#F2EDE3"
export const SPHERE_INK = "#171415"
export const SPHERE_INK2 = "#6B5F58"
export const SPHERE_CREAM = "#FBF6EC"
export const SPHERE_HIGHLIGHT = "#3683F1"

export type SphereSwatch = { bg: string; ink: string }

export const SPHERE_PALETTE: Record<string, SphereSwatch> = {
  kiwi:     { bg: "#CADC60", ink: "#1F1A12" },
  pink:     { bg: "#F1B5DE", ink: "#171415" },
  babyblue: { bg: "#BFDDF4", ink: "#171415" },
  forest:   { bg: "#1F4A40", ink: "#EFE7D9" },
  cream:    { bg: "#F5F1E6", ink: "#171415" },
  ember:    { bg: "#E84C30", ink: "#FCEFE8" },
  marigold: { bg: "#EBC265", ink: "#1F1A12" },
  lilac:    { bg: "#D7CFF0", ink: "#2F1A40" },
}

// Tag → sphere color family
export const TAG_TO_SPHERE: Record<string, keyof typeof SPHERE_PALETTE> = {
  // interests
  artistic:        "ember",
  foodie:          "pink",
  "music-lover":   "lilac",
  gamer:           "ember",
  anime:           "pink",
  bookworm:        "forest",
  crafting:        "marigold",
  "coffee-lover":  "marigold",
  traveler:        "babyblue",
  outdoorsy:       "forest",
  // lifestyle
  fitness:         "babyblue",
  homebody:        "lilac",
  vegetarian:      "kiwi",
  // identity
  "pet-parent":    "kiwi",
  "lgbtq+":        "pink",
}

export function sphereFor(tag: string): SphereSwatch {
  return SPHERE_PALETTE[TAG_TO_SPHERE[tag] ?? "kiwi"]
}

// Tag → display label (hyphens become spaces; identity tags get cased properly)
const TAG_LABEL: Record<string, string> = {
  "music-lover": "music lover",
  "pet-parent": "pet parent",
  "lgbtq+": "LGBTQ+",
}
export function tagLabel(tag: string): string {
  return TAG_LABEL[tag] ?? tag.replace(/-/g, " ")
}

// Highly asymmetric border-radius — each sphere feels hand-drawn.
export const SPHERE_SHAPES = [
  "38% 62% 71% 29% / 57% 35% 65% 43%",
  "63% 37% 30% 70% / 41% 65% 35% 59%",
  "72% 28% 56% 44% / 33% 62% 38% 67%",
  "26% 74% 39% 61% / 68% 30% 70% 32%",
  "57% 43% 78% 22% / 25% 71% 29% 75%",
  "44% 56% 33% 67% / 71% 29% 60% 40%",
  "67% 33% 65% 35% / 38% 72% 28% 62%",
  "31% 69% 24% 76% / 60% 30% 70% 40%",
]

// Softer squircle shapes for tag balloons.
export const TAG_SHAPES = [
  "38% 62% 55% 45% / 52% 44% 56% 48%",
  "62% 38% 44% 56% / 46% 58% 42% 54%",
  "45% 55% 66% 34% / 57% 43% 61% 39%",
  "58% 42% 36% 64% / 38% 62% 46% 54%",
  "34% 66% 52% 48% / 62% 38% 55% 45%",
  "66% 34% 48% 52% / 44% 56% 38% 62%",
  "42% 58% 60% 40% / 36% 64% 52% 48%",
  "56% 44% 38% 62% / 60% 40% 44% 56%",
]

// Per-card "color family" — name + chip share one hue.
export const CARD_FAMILIES = [
  { name: "#C2548E", chipBg: "#F1B5DE", chipInk: "#171415" }, // pink
  { name: "#1F4A40", chipBg: "#CADC60", chipInk: "#1F1A12" }, // green
  { name: "#E84C30", chipBg: "#FFCEC0", chipInk: "#7A1A0E" }, // coral
  { name: "#7A4DAA", chipBg: "#D7CFF0", chipInk: "#2F1A40" }, // purple
  { name: "#C97A1A", chipBg: "#EBC265", chipInk: "#1F1A12" }, // amber
] as const

// Per-group accent — hashed from group id so the chip color is stable across screens.
const GROUP_ACCENTS: SphereSwatch[] = [
  { bg: "#3683F1", ink: "#F4EBDE" },
  { bg: "#F1B5DE", ink: "#171415" },
  { bg: "#CADC60", ink: "#1F1A12" },
  { bg: "#EBC265", ink: "#1F1A12" },
  { bg: "#E84C30", ink: "#FCEFE8" },
  { bg: "#D7CFF0", ink: "#2F1A40" },
  { bg: "#BFDDF4", ink: "#171415" },
]

export function groupAccent(id: string | undefined | null): SphereSwatch {
  const str = String(id ?? "")
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  return GROUP_ACCENTS[Math.abs(h) % GROUP_ACCENTS.length]
}

// Stable hash → index helper (for picking color family per user).
export function hashIndex(id: string, mod: number): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return Math.abs(h) % mod
}
