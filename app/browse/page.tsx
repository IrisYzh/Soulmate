import { createServerClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { ensureCandidateCircle } from "@/lib/circleGen"
import { signedPhotoUrl } from "@/lib/storage"
import type { UserProfile } from "@/lib/types"
import ExploreClient from "./ExploreClient"

export const revalidate = 0

export default async function BrowsePage() {
  const currentUser = await getCurrentUser()
  const supabase = createServerClient()

  // Fetch current user's tags + avatar URL
  let currentUserTags: string[] = []
  let currentUserAvatarUrl: string | null = null
  if (currentUser) {
    const { data: myProfile } = await supabase
      .from("users")
      .select("lifestyle_tags, face_photo_url")
      .eq("id", currentUser.id)
      .eq("is_confirmed", true)
      .maybeSingle()
    currentUserTags = myProfile?.lifestyle_tags ?? []
    if (myProfile?.face_photo_url) {
      currentUserAvatarUrl = await signedPhotoUrl(
        supabase,
        "face-photos",
        myProfile.face_photo_url,
        3600,
        "browse — current user"
      )
    }

    // Lazy-bootstrap: make sure the user has at least one candidate circle to
    // browse. No-op if they already have one (matched but unjoined).
    if (currentUserTags.length > 0) {
      await ensureCandidateCircle(supabase, currentUser.id)
    }
  }

  // Fetch all confirmed users
  let query = supabase
    .from("users")
    .select("*")
    .eq("is_confirmed", true)
    .order("created_at", { ascending: true })

  if (currentUser) query = query.neq("id", currentUser.id)

  const { data, error } = await query
  if (error) {
    // BUG-04 fix: don't silently fall back to "empty state" when the DB is
    // unreachable — render an explicit error so the failure is visible.
    console.error("[browse] users query failed:", error)
    return <BrowseError message={error.message} />
  }

  let users = (data ?? []) as UserProfile[]

  // Vibe filter: only show users sharing at least one lifestyle tag
  if (currentUserTags.length > 0) {
    users = users.filter((u) =>
      u.lifestyle_tags.some((tag) => currentUserTags.includes(tag))
    )
  }

  // Generate signed face-photo URLs for filtered users
  const usersWithUrls = await Promise.all(
    users.map(async (user) => {
      const signedFaceUrl = await signedPhotoUrl(
        supabase,
        "face-photos",
        user.face_photo_url,
        3600,
        `browse — user ${user.id}`
      )
      return { ...user, signedFaceUrl }
    })
  )

  // Fetch candidate circles for the current user — circles where they're in
  // member_ids (algorithmic composition) but NOT yet in joined_ids
  // (haven't tapped "join this circle" yet).
  let groupsRaw: Record<string, unknown>[] = []
  if (currentUser) {
    const { data: matched } = await supabase
      .from("groups")
      .select("*")
      .contains("member_ids", [currentUser.id])
      .order("created_at", { ascending: false })
      .limit(20)
    groupsRaw = ((matched ?? []) as Record<string, unknown>[]).filter(
      (g) => !((g.joined_ids as string[]) ?? []).includes(currentUser.id)
    )
  }

  // Fetch the user's already-joined circles too — used by the deep-link
  // redirect (?for=<userId>) so connecting to someone in your joined circle
  // sends you straight to /circle/<id>.
  let joinedGroups: { id: string; member_ids: string[] }[] = []
  if (currentUser) {
    const { data: joined } = await supabase
      .from("groups")
      .select("id, member_ids")
      .contains("joined_ids", [currentUser.id])
    joinedGroups = (joined ?? []) as { id: string; member_ids: string[] }[]
  }

  // Build a userId → UserProfile map from the full (unfiltered) list for member lookups
  const allUsersMap = new Map((data ?? []).map((u) => [u.id, u as UserProfile]))

  // Generate signed avatar URLs for each candidate group's member list
  const groupsWithUrls = await Promise.all(
    groupsRaw.map(async (group) => {
      const memberIds = (group.member_ids as string[]) ?? []
      const memberAvatars = (
        await Promise.all(
          memberIds.slice(0, 4).map(async (memberId: string) => {
            const member = allUsersMap.get(memberId)
            if (!member?.face_photo_url) return null
            const signedUrl = await signedPhotoUrl(
              supabase,
              "face-photos",
              member.face_photo_url,
              3600,
              `browse — candidate group member ${memberId}`
            )
            return {
              id: memberId,
              signedUrl,
              name:
                member.display_name ??
                member.face_photo_url.match(/^demo\/([^-]+)-face/)?.[1] ??
                `User ${memberId.slice(0, 6)}`,
            }
          })
        )
      ).filter((m): m is NonNullable<typeof m> => m !== null)
      return { ...group, memberAvatars }
    })
  )

  return (
    <ExploreClient
      users={usersWithUrls}
      currentUserTags={currentUserTags}
      currentUserAvatarUrl={currentUserAvatarUrl}
      groups={groupsWithUrls as Parameters<typeof ExploreClient>[0]["groups"]}
      joinedGroups={joinedGroups}
    />
  )
}

// Rendered when the users query fails — distinguishes a real DB error from
// the legitimate "no profiles yet" empty state.
function BrowseError({ message }: { message: string }) {
  return (
    <main
      style={{
        minHeight: "calc(100dvh - 80px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "0 24px",
        background: "var(--bone)",
      }}
    >
      <div style={{ maxWidth: 360, textAlign: "center" }}>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontStyle: "italic",
            fontWeight: 700,
            fontSize: 24,
            color: "var(--ink)",
            letterSpacing: "-0.02em",
            marginBottom: 10,
          }}
        >
          something&rsquo;s off.
        </div>
        <p
          style={{
            margin: "0 0 16px",
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 13,
            color: "var(--ink-2)",
            lineHeight: 1.55,
          }}
        >
          We couldn&rsquo;t load profiles right now. The database might be unreachable.
        </p>
        <code
          style={{
            display: "inline-block",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 11,
            color: "#C2362A",
            background: "rgba(194,54,42,0.08)",
            padding: "6px 10px",
            borderRadius: 8,
            wordBreak: "break-word",
          }}
        >
          {message}
        </code>
      </div>
    </main>
  )
}
