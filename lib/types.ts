// Data model types matching the Supabase schema defined in ARCHITECTURE.md

export interface UserProfile {
  id: string
  display_name: string | null
  face_photo_url: string
  space_photo_url: string
  ai_profile: string
  lifestyle_tags: LifestyleTag[]
  custom_tags: string[]
  is_confirmed: boolean
  created_at: string
}

export interface Group {
  id: string
  member_ids: string[]
  shared_tags: LifestyleTag[]
  suggested_scene: string
  scene_description: string
  created_at: string
}

// Predefined lifestyle tags used for group matching and scene lookup
export type LifestyleTag =
  | "artistic"
  | "minimalist"
  | "outdoorsy"
  | "cozy"
  | "social"
  | "intellectual"
  | "adventurous"
  | "homebody"
  | "foodie"
  | "fitness"
  | "music-lover"
  | "pet-parent"
  | "night-owl"
  | "early-bird"
  | "traveler"

// Shape returned by /api/generate-profile
export interface GenerateProfileResponse {
  profile: string
  predefined_tags: LifestyleTag[]
  custom_tags: string[]
  facePhotoUrl: string
  spacePhotoUrl: string
}
