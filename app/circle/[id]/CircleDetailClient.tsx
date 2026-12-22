"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as Icons from "@/components/sphere/icons"
import SphereMap from "@/components/sphere/SphereMap"
import {
  SPHERE_CREAM, SPHERE_INK, SPHERE_INK2,
  SPHERE_PALETTE, SPHERE_SHAPES, sphereFor, tagLabel, groupAccent,
} from "@/components/sphere/tokens"

interface DetailMember {
  id: string
  name: string
  city: string | null
  signedUrl: string | null
  isMe: boolean
}

interface Props {
  groupId: string
  title: string | null
  sceneName: string
  sceneDescription: string
  meetingAt: string | null
  sharedTags: string[]
  members: DetailMember[]
}

function formatMeetingLabel(iso: string | null): string {
  if (!iso) return "tbd"
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return "tbd"
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]
  const h = d.getHours()
  const m = d.getMinutes()
  const ampm = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 || 12
  return `${day} · ${h12}:${String(m).padStart(2, "0")} ${ampm}`
}

export default function CircleDetailClient({
  groupId,
  title,
  sceneName,
  sceneDescription,
  meetingAt,
  sharedTags,
  members,
}: Props) {
  const router = useRouter()
  const [descExpanded, setDescExpanded] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [leaveError, setLeaveError] = useState<string | null>(null)
  const descIsLong = (sceneDescription ?? "").length > 110
  const accent = groupAccent(groupId)
  const memberColors = ["kiwi", "pink", "marigold", "ember", "lilac", "babyblue"]
  const top4 = members.slice(0, 4)

  async function handleLeave() {
    if (leaving) return
    if (!confirm("Leave this circle? You'll lose access to the chat and details.")) return
    setLeaving(true)
    setLeaveError(null)
    const res = await fetch(`/api/groups/${groupId}/leave`, { method: "POST" })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      setLeaveError(json.error ?? "Couldn't leave the circle.")
      setLeaving(false)
      return
    }
    router.push("/group")
    router.refresh()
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
      {/* Minimal header: close button only. Tapping returns to the chat. */}
      <div
        style={{
          padding: "max(env(safe-area-inset-top), 14px) 20px 10px",
          flexShrink: 0,
          display: "flex", alignItems: "center", gap: 12,
        }}
      >
        <Link
          href={`/group/chat?groupId=${groupId}`}
          aria-label="Close"
          className="btn-press"
          style={{
            width: 42, height: 42, borderRadius: 13,
            background: "transparent",
            border: `1.5px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 0, flexShrink: 0,
            textDecoration: "none",
          }}
        >
          <Icons.Close style={{ width: 14, height: 14 }} />
        </Link>
      </div>

      <div
        className="sphere-scroll"
        style={{
          flex: 1,
          padding: "0 22px 16px",
          overflowY: "auto",
          overscrollBehavior: "contain",
          display: "flex", flexDirection: "column",
        }}
      >
        {/* Title block */}
        <div style={{ marginBottom: 8, flexShrink: 0 }}>
          <div
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 11, fontWeight: 700, letterSpacing: "0.10em",
              color: SPHERE_INK2, textTransform: "uppercase",
              marginBottom: 4,
            }}
          >
            your circle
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
            {title ?? "Your circle"}.
          </div>
        </div>

        {/* Member row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 6,
            margin: "8px -4px 6px",
            flexShrink: 0,
          }}
        >
          {top4.map((m, i) => {
            const c = SPHERE_PALETTE[memberColors[i % memberColors.length]]
            const rot = i % 2 === 0 ? -4 : 5
            return (
              <div
                key={m.id}
                style={{
                  flex: 1,
                  display: "flex", flexDirection: "column",
                  alignItems: "center", gap: 8,
                }}
              >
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
                    <Image
                      src={m.signedUrl}
                      alt={m.name}
                      fill
                      sizes="72px"
                      className="object-cover"
                      style={{ objectPosition: "center 25%" }}
                      draggable={false}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%", height: "100%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: c.ink,
                      }}
                    >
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
                  {m.isMe ? "you" : m.name.split(" ")[0]}
                </span>
              </div>
            )
          })}
        </div>

        {/* Invitation tile */}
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
              {formatMeetingLabel(meetingAt)}
            </span>
          </div>
          {sceneName && (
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
              {sceneName}
            </div>
          )}
          {sceneDescription && (
            <div style={{ marginTop: 6, marginBottom: 12 }}>
              <div
                style={{
                  fontFamily: "var(--font-inter), sans-serif",
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: SPHERE_INK2,
                  lineHeight: 1.4,
                  display: "-webkit-box",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: descExpanded ? ("unset" as unknown as number) : 2,
                  overflow: "hidden",
                }}
              >
                {sceneDescription}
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

          <SphereMap query={sceneName} />
        </div>

        {/* Shared tags */}
        {sharedTags.length > 0 && (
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
              {sharedTags.map((tg) => {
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

        {/* Leave circle — destructive action, kept at the very bottom in a
            quieter red treatment so it doesn't compete with the meet info. */}
        <div style={{ marginTop: "auto", paddingTop: 16, flexShrink: 0 }}>
          {leaveError && (
            <p
              style={{
                margin: "0 4px 8px",
                fontFamily: "var(--font-inter), sans-serif",
                fontSize: 12,
                fontWeight: 600,
                color: "#C2362A",
              }}
            >
              {leaveError}
            </p>
          )}
          <button
            onClick={handleLeave}
            disabled={leaving}
            className="btn-press"
            style={{
              width: "100%",
              height: 44,
              borderRadius: 999,
              background: "transparent",
              border: "1.5px solid #C2362A",
              color: "#C2362A",
              fontFamily: "var(--font-inter), sans-serif",
              fontWeight: 600,
              fontSize: 13.5,
              letterSpacing: "-0.005em",
              cursor: leaving ? "not-allowed" : "pointer",
              opacity: leaving ? 0.5 : 1,
            }}
          >
            {leaving ? "leaving…" : "leave circle"}
          </button>
        </div>

      </div>
    </main>
  )
}

// (Map placeholder removed — now using <SphereMap> with a real Google Maps embed.)
