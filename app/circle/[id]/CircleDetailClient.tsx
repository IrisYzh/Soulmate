"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import * as Icons from "@/components/sphere/icons"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2,
  SPHERE_PALETTE, SPHERE_SHAPES, sphereFor, tagLabel, groupAccent, hashIndex,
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
  const [descExpanded, setDescExpanded] = useState(false)
  const descIsLong = (sceneDescription ?? "").length > 110
  const accent = groupAccent(groupId)
  const memberColors = ["kiwi", "pink", "marigold", "ember", "lilac", "babyblue"]
  const top4 = members.slice(0, 4)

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

          <SphereMiniMap seed={hashIndex(groupId, 4)} />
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

      </div>
    </main>
  )
}

// Mini map — same illustration as the one in ExploreClient.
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
