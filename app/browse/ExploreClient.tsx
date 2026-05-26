"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import type { UserProfile, Group } from "@/lib/types"
import SphereHeader from "@/components/sphere/SphereHeader"
import * as Icons from "@/components/sphere/icons"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2, SPHERE_HIGHLIGHT,
  SPHERE_PALETTE, SPHERE_SHAPES, TAG_SHAPES,
  CARD_FAMILIES, sphereFor, tagLabel, hashIndex, groupAccent,
} from "@/components/sphere/tokens"

// ── Types ────────────────────────────────────────────────────
interface UserWithUrl extends UserProfile {
  signedFaceUrl: string | null
}
interface MemberAvatar {
  id: string
  signedUrl: string | null
  name: string
}
interface GroupWithAvatars extends Group {
  memberAvatars: MemberAvatar[]
}

// ── Helpers ──────────────────────────────────────────────────
function resolveDisplayName(u: UserProfile): string {
  if (u.display_name) return u.display_name
  if (u.face_photo_url.startsWith("demo/")) {
    const m = u.face_photo_url.match(/^demo\/([^-]+)-face/)
    if (m) return m[1].charAt(0).toUpperCase() + m[1].slice(1)
  }
  return `User ${u.id.slice(0, 6)}`
}

// Friendly relative label for a future timestamp: "Sat · 7:30 PM",
// "in 3 days", "today", "soon", etc. Formatted client-side so timezone is
// the viewer's local TZ.
function formatMeetingLabel(iso: string | null): string {
  if (!iso) return "tbd"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "tbd"
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]
  const hours = d.getHours()
  const mins = d.getMinutes()
  const ampm = hours >= 12 ? "PM" : "AM"
  const h12 = hours % 12 || 12
  return `${day} · ${h12}:${String(mins).padStart(2, "0")} ${ampm}`
}

// ── Tab switcher (sphere pill) ───────────────────────────────
function SphereTabSwitcher({
  value,
  onChange,
}: {
  value: "people" | "group"
  onChange: (v: "people" | "group") => void
}) {
  const tabs: { id: "people" | "group"; label: string }[] = [
    { id: "people", label: "people" },
    { id: "group",  label: "circles" },
  ]
  return (
    <div style={{ padding: "4px 20px 10px", display: "flex", gap: 8, flexShrink: 0 }}>
      {tabs.map((t) => {
        const active = value === t.id
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            style={{
              padding: "8px 16px",
              borderRadius: 999,
              border: active ? "none" : `1.5px solid ${SPHERE_INK}`,
              background: active ? SPHERE_INK : "transparent",
              color: active ? SPHERE_CREAM : SPHERE_INK,
              fontFamily: "var(--font-inter), sans-serif",
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: "-0.005em",
              cursor: "pointer",
            }}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

// ── Orbital tag layout — 4-corner distribution per the reference ─
type Slot = { top: number; left?: number; right?: number; rot: number }

function getTagSlots(count: number, seed: number): Slot[] {
  const POOL_6: Slot[][] = [
    [
      { top:  3, left:  -4, rot: -6 },
      { top: 10, right: -8, rot:  5 },
      { top: 120, left: -10, rot: -4 },
      { top: 120, right: -8, rot:  4 },
      { top: 234, left:   8, rot: -5 },
      { top: 228, right: -8, rot:  5 },
    ],
    [
      { top:  7, left:   0, rot: -5 },
      { top:  8, right: -12, rot:  7 },
      { top: 126, left:  -8, rot:  5 },
      { top: 118, right: -10, rot: -4 },
      { top: 238, left:  16, rot: -6 },
      { top: 222, right:  4, rot:  5 },
    ],
    [
      { top: -1, left:   6, rot: -7 },
      { top: 16, right:  -6, rot:  6 },
      { top: 118, left: -12, rot: -5 },
      { top: 126, right: -12, rot:  5 },
      { top: 240, left:   4, rot: -4 },
      { top: 226, right:  10, rot:  7 },
    ],
  ]
  const POOL_5: Slot[][] = [
    [
      { top:  3, left:  -4, rot: -6 },
      { top: 10, right: -8, rot:  5 },
      { top: 120, left: -10, rot: -4 },
      { top: 234, left:   8, rot: -5 },
      { top: 228, right: -8, rot:  5 },
    ],
    [
      { top:  9, left:   0, rot: -5 },
      { top:  8, right: -12, rot:  7 },
      { top: 126, left:  -8, rot:  5 },
      { top: 238, left:  18, rot: -6 },
      { top: 224, right:  4, rot:  5 },
    ],
    [
      { top: -1, left:   6, rot: -7 },
      { top: 14, right:  -6, rot:  6 },
      { top: 118, left: -12, rot: -5 },
      { top: 240, left:   4, rot: -4 },
      { top: 226, right: -12, rot:  6 },
    ],
  ]
  const POOL_4: Slot[][] = [
    [
      { top:  3, left:  -4, rot: -6 },
      { top: 10, right: -8, rot:  5 },
      { top: 234, left:   8, rot: -5 },
      { top: 228, right: -8, rot:  5 },
    ],
    [
      { top:  9, left:   0, rot: -5 },
      { top:  8, right: -12, rot:  7 },
      { top: 238, left:  18, rot: -6 },
      { top: 224, right:  4, rot:  4 },
    ],
    [
      { top: -1, left:   6, rot: -7 },
      { top: 14, right:  -6, rot:  6 },
      { top: 240, left:   4, rot: -4 },
      { top: 226, right: -12, rot:  6 },
    ],
  ]
  const pool = count >= 6 ? POOL_6 : count === 5 ? POOL_5 : POOL_4
  return pool[seed % pool.length]
}

// Sort so the 4 longest labels go to the corners.
function sortTagsForLayout(tags: string[], count: number): string[] {
  const sorted = [...tags].sort((a, b) => tagLabel(b).length - tagLabel(a).length)
  if (count >= 6) {
    return [sorted[0], sorted[1], sorted[4], sorted[5], sorted[2], sorted[3]]
  }
  if (count === 5) {
    return [sorted[0], sorted[1], sorted[4] ?? sorted[0], sorted[2], sorted[3]]
  }
  return sorted.slice(0, 4)
}

// ── People Card (Sphere) ─────────────────────────────────────
function SpherePeopleCard({
  user,
  currentUserTags,
  blobSeed,
  onBack,
  onPass,
  onLike,
  canGoBack,
}: {
  user: UserWithUrl
  currentUserTags: string[]
  blobSeed: number
  onBack: () => void
  onPass: () => void
  onLike: () => void
  canGoBack: boolean
}) {
  const name = resolveDisplayName(user)
  const family = CARD_FAMILIES[blobSeed % CARD_FAMILIES.length]
  const allTags = user.lifestyle_tags.slice(0, 6)
  const ordered = sortTagsForLayout(allTags, allTags.length)
  const sharedSet = new Set(currentUserTags)
  const slots = getTagSlots(allTags.length, blobSeed)
  const city = user.city
  const age = user.age
  // Build the chip text from whatever's set; if neither is, fall back to a soft cue.
  const chipText =
    city && age != null ? `${city} · ${age}`
      : city ? city
      : age != null ? `${age}`
      : "soulmate vibe"

  return (
    <div
      key={user.id}
      className="sphere-screen-enter"
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        padding: "0 22px 12px",
      }}
    >
      {/* Headline */}
      <div style={{ marginBottom: 6, flexShrink: 0 }}>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontWeight: 800,
            fontSize: 30,
            lineHeight: 1,
            color: SPHERE_INK,
            letterSpacing: "-0.03em",
          }}
        >
          Meet
        </div>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 44,
            lineHeight: 1,
            color: family.name,
            letterSpacing: "-0.035em",
            marginTop: 2,
          }}
        >
          {name}.
        </div>
      </div>

      {/* Portrait + orbital tags */}
      <div style={{ position: "relative", flex: "0 1 auto", height: 326, margin: "8px 0 22px" }}>
        <div
          style={{
            position: "absolute",
            top: 55, left: "50%",
            transform: "translateX(-50%)",
            width: 210, height: 210,
            borderRadius: SPHERE_SHAPES[(blobSeed + 1) % SPHERE_SHAPES.length],
            background: family.chipBg,
            overflow: "hidden",
            zIndex: 2,
          }}
        >
          {user.signedFaceUrl ? (
            <Image
              src={user.signedFaceUrl}
              alt={name}
              fill
              sizes="210px"
              className="object-cover"
              style={{ objectPosition: "center 20%" }}
              priority
              draggable={false}
            />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(0,0,0,0.18)" }}>
              <Icons.User style={{ width: 56, height: 56 }} />
            </div>
          )}
        </div>

        {ordered.map((tg, i) => {
          const slot = slots[i]
          if (!slot || !tg) return null
          const isShared = sharedSet.has(tg)
          const tagColor = sphereFor(tg)
          const label = tagLabel(tg)
          const size = label.length >= 10 ? 92 : label.length >= 6 ? 80 : 68
          return (
            <div
              key={tg}
              style={{
                position: "absolute",
                top: slot.top,
                left: slot.left,
                right: slot.right,
                transform: `rotate(${slot.rot}deg)`,
                zIndex: 1,
              }}
            >
              <div
                style={{
                  width: size, height: size,
                  borderRadius: TAG_SHAPES[(blobSeed + i) % TAG_SHAPES.length],
                  background: isShared ? tagColor.bg : "transparent",
                  color: isShared ? tagColor.ink : SPHERE_INK,
                  border: isShared ? "none" : `2.5px solid ${tagColor.bg}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  textAlign: "center",
                  padding: "6px 10px",
                  fontFamily: "var(--font-inter), sans-serif",
                  fontWeight: 600,
                  fontSize: 13,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.2,
                }}
              >
                {label}
              </div>
            </div>
          )
        })}
      </div>

      {/* Info tile */}
      <div
        style={{
          background: SPHERE_CREAM,
          borderRadius: 16,
          padding: "12px 14px",
          marginBottom: 12,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "inline-flex", marginBottom: 6 }}>
          <span
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 12,
              letterSpacing: "-0.005em",
              color: family.chipInk,
              background: family.chipBg,
              padding: "3px 10px",
              borderRadius: 999,
            }}
          >
            {chipText}
          </span>
        </div>
        <div
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 13.5,
            lineHeight: 1.45,
            color: SPHERE_INK,
            fontWeight: 500,
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {user.ai_profile}
        </div>
      </div>

      {/* Action row */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, marginTop: "auto" }}>
        <button
          onClick={onBack}
          aria-label="Previous profile"
          disabled={!canGoBack}
          className="btn-press"
          style={{
            width: 48, height: 48, borderRadius: "50%",
            background: "transparent",
            border: `1.5px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: canGoBack ? "pointer" : "not-allowed",
            padding: 0, flexShrink: 0,
            opacity: canGoBack ? 1 : 0.35,
          }}
        >
          <Icons.ArrowLeft style={{ width: 17, height: 17 }} />
        </button>

        <button
          onClick={onPass}
          aria-label="Pass"
          className="btn-press"
          style={{
            width: 48, height: 48, borderRadius: "50%",
            background: "transparent",
            border: `1.5px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", padding: 0, flexShrink: 0,
          }}
        >
          <Icons.Close style={{ width: 17, height: 17 }} />
        </button>

        <Link
          href={`/browse?tab=circles&for=${encodeURIComponent(user.id)}`}
          className="btn-press"
          style={{
            flex: 1, height: 52, borderRadius: 999,
            background: SPHERE_INK,
            color: SPHERE_CREAM,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600, fontSize: 15,
            letterSpacing: "-0.005em",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            textDecoration: "none",
          }}
        >
          connect
          <Icons.Wave style={{ width: 15, height: 15 }} />
        </Link>

        <button
          onClick={onLike}
          aria-label="Like"
          className="btn-press"
          style={{
            width: 48, height: 48, borderRadius: "50%",
            background: SPHERE_HIGHLIGHT,
            border: "none",
            color: "#F4EBDE",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", padding: 0, flexShrink: 0,
          }}
        >
          <Icons.Heart style={{ width: 17, height: 17 }} />
        </button>
      </div>
    </div>
  )
}

// ── Mini map illustration ────────────────────────────────────
function SphereMiniMap({ seed = 0 }: { seed?: number }) {
  const a = seed % 2 === 0
  return (
    <div style={{ width: "100%", height: 96, borderRadius: 12, background: SPHERE_BG, overflow: "hidden", position: "relative" }}>
      <svg viewBox="0 0 300 96" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <rect x={a ? 6 : 190} y={a ? 8 : 12} width={a ? 80 : 96} height={a ? 36 : 44} rx="10" fill="#CADC60" opacity="0.65" />
        <path
          d={a
            ? "M198 70 Q 230 56, 260 70 T 300 76 L 300 96 L 198 96 Z"
            : "M0 60 Q 28 50, 58 62 T 110 68 L 110 96 L 0 96 Z"}
          fill="#BFDDF4" opacity="0.7"
        />
        <path
          d={a
            ? "M-4 56 C 60 60, 110 30, 180 36 S 290 50, 304 48"
            : "M-4 40 C 70 38, 130 60, 200 56 S 290 38, 304 42"}
          stroke="#E5DCC9" strokeWidth="9" fill="none" strokeLinecap="round"
        />
        <path
          d={a
            ? "M-4 56 C 60 60, 110 30, 180 36 S 290 50, 304 48"
            : "M-4 40 C 70 38, 130 60, 200 56 S 290 38, 304 42"}
          stroke={SPHERE_CREAM} strokeWidth="3" fill="none" strokeDasharray="6 4"
        />
        <line x1={a ? 110 : 170} y1="0" x2={a ? 150 : 130} y2="96" stroke="#E5DCC9" strokeWidth="7" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: "50%", top: "52%", transform: "translate(-50%, -100%)" }}>
        <svg viewBox="0 0 24 32" style={{ width: 22, height: 30 }}>
          <path
            d="M12 1 C 6 1, 2 5, 2 11 C 2 18, 12 31, 12 31 C 12 31, 22 18, 22 11 C 22 5, 18 1, 12 1 Z"
            fill={SPHERE_INK} stroke={SPHERE_CREAM} strokeWidth="1.6" strokeLinejoin="round"
          />
          <circle cx="12" cy="11" r="3.5" fill={SPHERE_CREAM} />
        </svg>
      </div>
    </div>
  )
}

// ── Group Card (Sphere) ──────────────────────────────────────
function SphereGroupCard({
  group,
  onBrowse,
}: {
  group: GroupWithAvatars
  onBrowse: () => void
}) {
  const router = useRouter()
  const memberColors = ["kiwi", "pink", "marigold", "ember", "lilac", "babyblue"]
  const top4 = group.memberAvatars.slice(0, 4)
  const accent = groupAccent(group.id)
  const [descExpanded, setDescExpanded] = useState(false)
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(null)
  // Only show the toggle when there's enough text to actually clip past 2 lines.
  const descIsLong = (group.scene_description ?? "").length > 110

  async function handleJoin() {
    setJoining(true)
    setJoinError(null)
    const res = await fetch(`/api/groups/${group.id}/join`, { method: "POST" })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      setJoinError(json.error ?? "Couldn't join the circle.")
      setJoining(false)
      return
    }
    router.push(`/group/chat?groupId=${group.id}`)
  }

  return (
    <div
      key={group.id}
      className="sphere-scroll sphere-screen-enter"
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        padding: "0 22px 12px",
        overflowY: "auto",
        overscrollBehavior: "contain",
      }}
    >
      <div style={{ marginBottom: 8, flexShrink: 0 }}>
        <div
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 11, fontWeight: 700, letterSpacing: "0.10em",
            color: SPHERE_INK2, textTransform: "uppercase",
            marginBottom: 4,
          }}
        >
          a circle for you
        </div>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontSize: 28,
            lineHeight: 1.02,
            color: SPHERE_INK,
            letterSpacing: "-0.03em",
            fontWeight: 600,
          }}
        >
          {group.title ?? "Your circle"}.
        </div>
      </div>

      {/* Member row */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 6, margin: "8px -4px 6px", flexShrink: 0 }}>
        {top4.map((m, i) => {
          const c = SPHERE_PALETTE[memberColors[i % memberColors.length]]
          const rot = i % 2 === 0 ? -4 : 5
          return (
            <div key={m.id} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 72, height: 72,
                  borderRadius: SPHERE_SHAPES[i % SPHERE_SHAPES.length],
                  background: c.bg,
                  overflow: "hidden",
                  position: "relative",
                  transform: `rotate(${rot}deg)`,
                }}
              >
                {m.signedUrl ? (
                  <Image src={m.signedUrl} alt={m.name} fill sizes="72px" className="object-cover" style={{ objectPosition: "center 25%" }} draggable={false} />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: c.ink }}>
                    <Icons.User style={{ width: 26, height: 26 }} />
                  </div>
                )}
              </div>
              <span
                style={{
                  fontFamily: "var(--font-fraunces), Georgia, serif",
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: 12.5,
                  color: SPHERE_INK,
                  background: SPHERE_CREAM,
                  padding: "3px 12px",
                  borderRadius: 999,
                  transform: `rotate(${-rot * 0.5}deg)`,
                  whiteSpace: "nowrap",
                  maxWidth: "100%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {m.name.split(" ")[0]}
              </span>
            </div>
          )
        })}
      </div>

      {/* Invitation eyebrow + tile */}
      <div
        style={{
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 11, fontWeight: 700,
          letterSpacing: "0.10em",
          color: SPHERE_INK2, textTransform: "uppercase",
          margin: "10px 0 8px 4px",
          flexShrink: 0,
        }}
      >
        the invitation
      </div>
      <div
        style={{
          background: SPHERE_CREAM,
          borderRadius: 18,
          padding: "14px 16px 16px",
          marginBottom: 14,
          flexShrink: 0,
        }}
      >
        <div style={{ display: "inline-flex", marginBottom: 8 }}>
          <span
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 12,
              color: accent.ink,
              background: accent.bg,
              padding: "3px 11px",
              borderRadius: 999,
            }}
          >
            {formatMeetingLabel(group.meeting_at)}
          </span>
        </div>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontSize: 20,
            lineHeight: 1.1,
            color: SPHERE_INK,
            letterSpacing: "-0.03em",
            fontWeight: 500,
          }}
        >
          {group.suggested_scene}
        </div>
        {group.scene_description && (
          <div style={{ marginTop: 4, marginBottom: 12 }}>
            <div
              style={{
                fontFamily: "var(--font-inter), sans-serif",
                fontSize: 12.5,
                fontWeight: 500,
                color: SPHERE_INK2,
                lineHeight: 1.4,
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: descExpanded ? "unset" as unknown as number : 2,
                overflow: "hidden",
              }}
            >
              {group.scene_description}
            </div>
            {descIsLong && (
              <button
                onClick={() => setDescExpanded((v) => !v)}
                className="btn-press"
                style={{
                  marginTop: 6,
                  padding: 0,
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "var(--font-inter), sans-serif",
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: SPHERE_INK,
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                {descExpanded ? "show less" : "show more"}
              </button>
            )}
          </div>
        )}

        <SphereMiniMap seed={hashIndex(group.id, 4)} />
      </div>

      {/* Shared tags */}
      {group.shared_tags.length > 0 && (
        <>
          <div
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 11, fontWeight: 700,
              letterSpacing: "0.10em",
              color: SPHERE_INK2, textTransform: "uppercase",
              margin: "0 0 8px 4px",
              flexShrink: 0,
            }}
          >
            what you share
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14, flexShrink: 0 }}>
            {group.shared_tags.map((tg) => {
              const c = sphereFor(tg)
              return (
                <span
                  key={tg}
                  style={{
                    fontFamily: "var(--font-fraunces), Georgia, serif",
                    fontStyle: "italic",
                    fontWeight: 500,
                    fontSize: 12.5,
                    color: c.ink,
                    background: c.bg,
                    padding: "5px 12px",
                    borderRadius: 999,
                    whiteSpace: "nowrap",
                  }}
                >
                  {tagLabel(tg)}
                </span>
              )
            })}
          </div>
        </>
      )}

      {/* CTAs */}
      <div style={{ marginTop: "auto", flexShrink: 0 }}>
        {joinError && (
          <p
            style={{
              margin: "0 4px 8px",
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 12, fontWeight: 600,
              color: "#C2362A",
            }}
          >
            {joinError}
          </p>
        )}
        <button
          onClick={handleJoin}
          disabled={joining}
          className="btn-press"
          style={{
            width: "100%", height: 50, borderRadius: 999,
            border: "none",
            background: joining ? "#D8CFC4" : SPHERE_INK,
            color: joining ? "#8A7F76" : SPHERE_CREAM,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600, fontSize: 15,
            letterSpacing: "-0.005em",
            cursor: joining ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            marginBottom: 8,
          }}
        >
          {joining ? "joining…" : "join this circle"}
          {!joining && <Icons.Arrow style={{ width: 16, height: 16 }} />}
        </button>

        <button
          onClick={onBrowse}
          disabled={joining}
          className="btn-press"
          style={{
            width: "100%", height: 44, borderRadius: 999,
            background: "transparent",
            border: `1.5px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600, fontSize: 13.5,
            letterSpacing: "-0.005em",
            cursor: joining ? "not-allowed" : "pointer",
            opacity: joining ? 0.5 : 1,
          }}
        >
          keep browsing
        </button>
      </div>
    </div>
  )
}

// ── Empty states ─────────────────────────────────────────────
function EmptyState({ title, body, href, cta }: { title: string; body: string; href: string; cta: string }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: "0 32px" }}>
      <div
        style={{
          width: 84, height: 84,
          borderRadius: SPHERE_SHAPES[2],
          background: SPHERE_CREAM,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: SPHERE_INK,
        }}
      >
        <Icons.Spark style={{ width: 28, height: 28 }} />
      </div>
      <div style={{ textAlign: "center" }}>
        <p
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontStyle: "italic",
            fontSize: 24,
            color: SPHERE_INK,
            letterSpacing: "-0.02em",
            marginBottom: 6,
            fontWeight: 700,
          }}
        >
          {title}
        </p>
        <p style={{ fontFamily: "var(--font-inter), sans-serif", fontSize: 13, color: SPHERE_INK2, lineHeight: 1.55 }}>
          {body}
        </p>
      </div>
      <Link
        href={href}
        className="btn-press"
        style={{
          padding: "12px 22px",
          borderRadius: 999,
          background: SPHERE_INK,
          color: SPHERE_CREAM,
          fontFamily: "var(--font-inter), sans-serif",
          fontWeight: 600, fontSize: 13,
          textDecoration: "none",
        }}
      >
        {cta} →
      </Link>
    </div>
  )
}

// ── Main Export ──────────────────────────────────────────────
export default function ExploreClient(props: {
  users: UserWithUrl[]
  currentUserTags: string[]
  currentUserAvatarUrl?: string | null
  groups: GroupWithAvatars[]
  joinedGroups?: { id: string; member_ids: string[] }[]
}) {
  return (
    <Suspense fallback={null}>
      <ExploreInner {...props} />
    </Suspense>
  )
}

function ExploreInner({
  users,
  currentUserTags,
  currentUserAvatarUrl,
  groups,
  joinedGroups = [],
}: {
  users: UserWithUrl[]
  currentUserTags: string[]
  currentUserAvatarUrl?: string | null
  groups: GroupWithAvatars[]
  joinedGroups?: { id: string; member_ids: string[] }[]
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState<"people" | "group">("people")
  const [peopleIdx, setPeopleIdx] = useState(0)
  const [groupIdx, setGroupIdx] = useState(0)

  // Deep-link: ?tab=circles&for=<userId> opens the circles tab on the group
  // containing that user. Powers the People-card "connect" button.
  // If that user happens to be in one of YOUR joined circles (which we filter
  // out of the browse list), redirect into /circle/<id> instead so the user
  // lands on the actual joined-circle detail page, not a random suggestion.
  useEffect(() => {
    const tab = searchParams.get("tab")
    const forId = searchParams.get("for")
    if (tab === "circles" || tab === "group") setActiveTab("group")
    else if (tab === "people") setActiveTab("people")
    if (forId) {
      const joined = joinedGroups.find((g) => g.member_ids.includes(forId))
      if (joined) {
        router.replace(`/circle/${joined.id}`)
        return
      }
      const idx = groups.findIndex((g) => g.member_ids.includes(forId))
      if (idx >= 0) setGroupIdx(idx)
    }
  }, [searchParams, groups, joinedGroups, router])

  // People deck is circular — looping wrap so the user never hits a dead-end.
  // Empty state only when there are literally no users to show.
  const peopleCount = users.length
  const currentUser = peopleCount > 0 ? users[((peopleIdx % peopleCount) + peopleCount) % peopleCount] : undefined
  const currentGroup = groups[groupIdx]

  return (
    <main
      style={{
        height: "calc(100dvh - 80px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
      className="select-none sphere-scroll"
    >
      <SphereHeader
        avatarSrc={currentUserAvatarUrl}
        avatarHref="/me"
      />

      <SphereTabSwitcher value={activeTab} onChange={setActiveTab} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0 }}>
        {activeTab === "people" ? (
          currentUser ? (
            <SpherePeopleCard
              key={currentUser.id}
              user={currentUser}
              currentUserTags={currentUserTags}
              blobSeed={hashIndex(currentUser.id, 8)}
              canGoBack={peopleCount > 1}
              onBack={() => setPeopleIdx((i) => i - 1)}
              onPass={() => setPeopleIdx((i) => i + 1)}
              onLike={() => setPeopleIdx((i) => i + 1)}
            />
          ) : (
            <EmptyState
              title="no souls yet."
              body="be the first — upload your profile and we'll start matching."
              href="/upload"
              cta="upload your profile"
            />
          )
        ) : currentGroup ? (
          <SphereGroupCard
            key={currentGroup.id}
            group={currentGroup}
            onBrowse={() => setGroupIdx((i) => (groups.length ? (i + 1) % groups.length : 0))}
          />
        ) : (
          <EmptyState
            title="no circles, yet."
            body="upload your profile and we'll match you with a vibe circle."
            href="/upload"
            cta="upload your profile"
          />
        )}
      </div>
    </main>
  )
}
