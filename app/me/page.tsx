import { redirect } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { createServerClient } from "@/lib/supabase/server"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { signedPhotoUrl } from "@/lib/storage"
import EditProfileClient from "./EditProfileClient"
import VibesEditor from "./VibesEditor"
import LifeCluesEditor from "./LifeCluesEditor"
import SphereHeader from "@/components/sphere/SphereHeader"
import * as Icons from "@/components/sphere/icons"
import {
  SPHERE_CREAM, SPHERE_INK, SPHERE_INK2, SPHERE_HIGHLIGHT,
  SPHERE_PALETTE, SPHERE_SHAPES,
} from "@/components/sphere/tokens"
import type { UserProfile } from "@/lib/types"

export const revalidate = 0

function deriveHandle(profile: UserProfile, email: string | undefined): string {
  if (profile.display_name) return profile.display_name.toLowerCase().replace(/\s+/g, "")
  if (email) return email.split("@")[0]
  return "wren"
}

function deriveDisplayName(profile: UserProfile): string {
  if (profile.display_name) return profile.display_name
  if (profile.face_photo_url.startsWith("demo/")) {
    const m = profile.face_photo_url.match(/^demo\/([^-]+)-face/)
    if (m) return m[1].charAt(0).toUpperCase() + m[1].slice(1)
  }
  return "Wren"
}

export default async function MePage() {
  const user = await getCurrentUser()
  if (!user) redirect("/login")

  const supabase = createServerClient()
  const { data: profile, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .eq("is_confirmed", true)
    .single<UserProfile>()

  if (error || !profile) redirect("/upload")

  const [facePhotoUrl, spacePhotoUrl] = await Promise.all([
    signedPhotoUrl(supabase, "face-photos", profile.face_photo_url, 3600, "me — face"),
    signedPhotoUrl(supabase, "space-photos", profile.space_photo_url, 3600, "me — space"),
  ])

  const displayName = deriveDisplayName(profile)
  const handle = deriveHandle(profile, user.email)
  const userCity = profile.city ?? ""

  // Real activity stats — all derived from live data, no hardcoded numbers.
  // - circles: # of groups containing this user
  // - meets:   # of unique OTHER people across all those circles
  // - messages:# of messages this user has sent
  // - vibes:   # of lifestyle tags on their profile
  const [{ count: messageCount }, myGroupsResult] = await Promise.all([
    supabase
      .from("group_messages")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("groups")
      .select("member_ids")
      .contains("member_ids", [user.id]),
  ])
  const myGroups = (myGroupsResult.data ?? []) as { member_ids: string[] }[]
  const uniqueMeets = new Set<string>()
  for (const g of myGroups) {
    for (const id of g.member_ids ?? []) {
      if (id !== user.id) uniqueMeets.add(id)
    }
  }
  const stats = {
    meets: uniqueMeets.size,
    events: myGroups.length,
    messages: messageCount ?? 0,
    vibes: profile.lifestyle_tags.length,
  }

  return (
    <main
      style={{
        height: "calc(100dvh - 80px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <SphereHeader
        avatarSrc={facePhotoUrl}
        userHandle={handle}
        userCity={userCity}
      />

      <div
        style={{
          padding: "4px 22px 14px",
          flexShrink: 0,
          display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontWeight: 800,
              fontSize: 36,
              lineHeight: 1,
              color: SPHERE_INK,
              letterSpacing: "-0.03em",
            }}
          >
            Hello,
          </div>
          <div
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontWeight: 800,
              fontStyle: "italic",
              fontSize: 36,
              lineHeight: 1,
              color: SPHERE_HIGHLIGHT,
              letterSpacing: "-0.03em",
              marginTop: 2,
            }}
          >
            {displayName}!
          </div>
        </div>

        <Link
          href="/upload"
          className="btn-press"
          style={{
            padding: "8px 14px",
            borderRadius: 999,
            background: "transparent",
            border: `1.5px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600,
            fontSize: 12,
            letterSpacing: "-0.005em",
            display: "flex", alignItems: "center", gap: 5,
            flexShrink: 0,
            textDecoration: "none",
          }}
        >
          <Icons.Refresh style={{ width: 11, height: 11 }} />
          re-shoot
        </Link>
      </div>

      <div
        className="sphere-scroll"
        style={{
          flex: 1,
          padding: "0 22px 16px",
          overflowY: "auto",
          overscrollBehavior: "contain",
        }}
      >
        {/* Two photos */}
        <SectionLabel>your two photos</SectionLabel>
        <div style={{ display: "flex", gap: 14, marginBottom: 22 }}>
          <SpherePhotoCard src={facePhotoUrl} label="you" color="pink" seed={1} />
          <SpherePhotoCard src={spacePhotoUrl} label="your world" color="kiwi" seed={2} locked />
        </div>

        {/* Editable soul */}
        <EditProfileClient
          initialProfile={profile.ai_profile}
          city={profile.city}
          age={profile.age}
        />

        {/* Library vibes — editable, 3 to 6 tags. The only tags used for matching. */}
        <div style={{ marginTop: 18, marginBottom: 8 }}>
          <VibesEditor initialTags={profile.lifestyle_tags} />
        </div>

        {/* Life clues — AI-written, display-only. Rewrite or edit by hand. */}
        <div style={{ marginBottom: 18 }}>
          <LifeCluesEditor initialClues={profile.custom_tags ?? []} />
        </div>

        {/* What's happening */}
        <SectionLabel>what&rsquo;s happening</SectionLabel>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginBottom: 18,
          }}
        >
          <StatTile chip="meets"    chipColor="pink"     value={String(stats.meets)}    sub="people in your circles" />
          <StatTile chip="events"   chipColor="kiwi"     value={String(stats.events)}   sub="upcoming meetups" />
          <StatTile chip="messages" chipColor="marigold" value={String(stats.messages)} sub="sent in chat" />
          <StatTile chip="vibes"    chipColor="babyblue" value={String(stats.vibes)}    sub="on your profile" />
        </div>
      </div>
    </main>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-inter), sans-serif",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2,
        textTransform: "uppercase",
        margin: "0 0 10px 4px",
      }}
    >
      {children}
    </div>
  )
}

function SpherePhotoCard({
  src,
  label,
  color,
  seed,
  locked,
}: {
  src: string | null
  label: string
  color: string
  seed: number
  locked?: boolean
}) {
  const c = SPHERE_PALETTE[color] ?? SPHERE_PALETTE.kiwi
  return (
    <div style={{ flex: 1, aspectRatio: "1 / 1.15", position: "relative" }}>
      <div
        style={{
          width: "100%", height: "100%",
          borderRadius: SPHERE_SHAPES[seed % SPHERE_SHAPES.length],
          background: c.bg,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {src ? (
          <Image
            src={src}
            alt={label}
            fill
            sizes="50vw"
            className="object-cover"
            style={{ objectPosition: "center 25%" }}
            draggable={false}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: c.ink }}>
            <Icons.User style={{ width: 40, height: 40, opacity: 0.5 }} />
          </div>
        )}
      </div>
      <div
        style={{
          position: "absolute", bottom: -6, left: "50%",
          transform: "translateX(-50%) rotate(-3deg)",
          background: SPHERE_CREAM,
          color: SPHERE_INK,
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 13,
          padding: "3px 12px",
          borderRadius: 999,
          whiteSpace: "nowrap",
          display: "inline-flex", alignItems: "center", gap: 5,
        }}
      >
        {locked && <Icons.Lock style={{ width: 10, height: 10 }} />}
        {label}
      </div>
    </div>
  )
}

function StatTile({
  chip,
  chipColor,
  value,
  sub,
}: {
  chip: string
  chipColor: string
  value: string
  sub: string
}) {
  const c = SPHERE_PALETTE[chipColor] ?? SPHERE_PALETTE.kiwi
  return (
    <div
      style={{
        background: SPHERE_CREAM,
        borderRadius: 16,
        padding: "12px 14px 13px",
      }}
    >
      <div style={{ display: "inline-flex", marginBottom: 8 }}>
        <span
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 11.5,
            color: c.ink,
            background: c.bg,
            padding: "2px 10px",
            borderRadius: 999,
          }}
        >
          {chip}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontWeight: 800,
            fontSize: 32,
            lineHeight: 1,
            color: SPHERE_INK,
            letterSpacing: "-0.03em",
          }}
        >
          {value}
        </div>
        <div
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 11,
            fontWeight: 500,
            color: SPHERE_INK2,
            letterSpacing: "-0.005em",
          }}
        >
          {sub}
        </div>
      </div>
    </div>
  )
}
