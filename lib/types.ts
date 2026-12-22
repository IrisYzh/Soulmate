// Data model types matching the Supabase schema defined in ARCHITECTURE.md

export interface UserProfile {
  id: string
  display_name: string | null
  city: string | null
  age: number | null
  face_photo_url: string
  space_photo_url: string
  ai_profile: string
  lifestyle_tags: LifestyleTag[]
  /**
   * Life clues: 2 to 3 short free-form tags the AI writes for this person from
   * their two photos (the user can also write or delete them). Shown on the
   * profile and the explore card. They NEVER take part in matching — only
   * lifestyle_tags do. See lib/vibes.ts.
   */
  custom_tags: string[]
  is_confirmed: boolean
  created_at: string
}

export interface Group {
  id: string
  /** Algorithmically-suggested composition. Includes everyone the matcher thinks belongs in this circle. */
  member_ids: string[]
  /** Subset of member_ids who explicitly clicked "join this circle". */
  joined_ids: string[]
  shared_tags: LifestyleTag[]
  /** AI-generated, evocative name for the circle (e.g. "Quiet Bookshop Society"). */
  title: string | null
  /** AI-suggested venue / activity (e.g. "Elliott Bay Book Company"). */
  suggested_scene: string
  scene_description: string
  /** When the group is scheduled to meet IRL — drives the countdown. */
  meeting_at: string | null
  created_at: string
}

// Predefined lifestyle tags. All describe interests, lifestyle, or identity —
// no abstract personality traits (extroverted/introverted etc.) since those
// don't translate well to AI-readable photo signals.
export type LifestyleTag =
  // — interests
  | "artistic"
  | "foodie"
  | "music-lover"
  | "gamer"
  | "anime"
  | "bookworm"
  | "crafting"
  | "coffee-lover"
  | "traveler"
  | "outdoorsy"
  // — lifestyle
  | "fitness"
  | "homebody"
  | "vegetarian"
  // — identity
  | "pet-parent"
  | "lgbtq+"

// Shape returned by /api/generate-profile.
// NOTE: signed Supabase URLs are intentionally NOT returned to the client.
// They're only used server-side to call GPT-4o. The client should display the
// user's locally-selected file preview (URL.createObjectURL) instead.
export interface GenerateProfileResponse {
  profile: string
  predefined_tags: LifestyleTag[]
  /** 2 to 3 AI-written life clues. Saved to users.custom_tags on confirm. */
  life_clues: string[]
}

// Shape returned by POST /api/rewrite-profile
export interface RewriteProfileResponse {
  /** Present when target was "soul". */
  profile?: string
  /** Present when target was "clues". */
  life_clues?: string[]
}

// Shape returned by /api/generate-group
export interface GenerateGroupResponse {
  title: string
  suggested_scene: string
  scene_description: string
}
