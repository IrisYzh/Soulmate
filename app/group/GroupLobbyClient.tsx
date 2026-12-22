"use client"

import Image from "next/image"
import Link from "next/link"
import SphereHeader from "@/components/sphere/SphereHeader"
import * as Icons from "@/components/sphere/icons"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2,
  SPHERE_PALETTE, SPHERE_SHAPES, groupAccent,
} from "@/components/sphere/tokens"

interface CircleMember {
  id: string
  name: string
  signedUrl: string | null
  isMe: boolean
}

interface JoinedCircle {
  id: string
  title: string | null
  sceneName: string
  meetingAt: string | null
  sharedTags: string[]
  members: CircleMember[]
  memberCount: number
  activeCount: number
}

interface Props {
  circles: JoinedCircle[]
  myAvatarUrl: string | null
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

export default function GroupLobbyClient({ circles, myAvatarUrl }: Props) {
  return (
    <main
      style={{
        height: "calc(100dvh - 80px)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <SphereHeader avatarSrc={myAvatarUrl} avatarHref="/me" />

      <div style={{ padding: "4px 22px 12px", flexShrink: 0 }}>
        <div
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 11, fontWeight: 700,
            letterSpacing: "0.10em",
            color: SPHERE_INK2,
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          your circles · {circles.length} joined
        </div>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontWeight: 800,
            fontStyle: "italic",
            fontSize: 30,
            lineHeight: 1.02,
            color: SPHERE_INK,
            letterSpacing: "-0.03em",
          }}
        >
          chat rooms.
        </div>
      </div>

      <div
        className="sphere-scroll"
        style={{
          flex: 1,
          padding: "0 22px 16px",
          overflowY: "auto",
          overscrollBehavior: "contain",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {circles.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {circles.map((c) => (
              <CircleListCard key={c.id} circle={c} />
            ))}
            <Link
              href="/browse?tab=circles"
              className="btn-press"
              style={{
                marginTop: 4,
                width: "100%", height: 46, borderRadius: 999,
                background: "transparent",
                border: `1.5px solid ${SPHERE_INK}`,
                color: SPHERE_INK,
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: 600, fontSize: 13.5,
                letterSpacing: "-0.005em",
                display: "flex", alignItems: "center", justifyContent: "center",
                textDecoration: "none",
              }}
            >
              browse more circles
            </Link>
          </>
        )}
      </div>
    </main>
  )
}

function EmptyState() {
  return (
    <div
      style={{
        flex: 1,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        gap: 18, padding: "0 24px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 84, height: 84,
          borderRadius: SPHERE_SHAPES[2],
          background: SPHERE_CREAM,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: SPHERE_INK,
        }}
      >
        <Icons.Users style={{ width: 30, height: 30 }} />
      </div>
      <p
        style={{
          margin: 0,
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontStyle: "italic",
          fontSize: 24,
          fontWeight: 700,
          color: SPHERE_INK,
          letterSpacing: "-0.02em",
        }}
      >
        no joined circles yet.
      </p>
      <p
        style={{
          margin: 0,
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 13,
          color: SPHERE_INK2,
          lineHeight: 1.55,
          maxWidth: 300,
        }}
      >
        browse the circles matched to your vibes and tap{" "}
        <span style={{ fontWeight: 700 }}>join this circle</span> to see it here.
      </p>
      <Link
        href="/browse?tab=circles"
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
        find a circle →
      </Link>
    </div>
  )
}

function CircleListCard({ circle }: { circle: JoinedCircle }) {
  const accent = groupAccent(circle.id)
  const top4 = circle.members.slice(0, 4)
  const memberColors = ["kiwi", "pink", "marigold", "lilac"]

  return (
    <Link
      href={`/group/chat?groupId=${circle.id}`}
      className="btn-press"
      style={{
        width: "100%",
        background: SPHERE_CREAM,
        borderRadius: 22,
        padding: "16px 18px 18px",
        border: "none",
        textAlign: "left",
        color: SPHERE_INK,
        textDecoration: "none",
        display: "block",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "inline-flex", marginBottom: 6 }}>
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
              {formatMeetingLabel(circle.meetingAt)}
            </span>
          </div>
          <div
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontSize: 22,
              lineHeight: 1.05,
              color: SPHERE_INK,
              letterSpacing: "-0.03em",
              fontWeight: 600,
            }}
          >
            {circle.title ?? "Your circle"}.
          </div>
          {circle.sceneName && (
            <div
              style={{
                fontFamily: "var(--font-inter), sans-serif",
                fontSize: 12.5, fontWeight: 500,
                color: SPHERE_INK2,
                marginTop: 4,
                display: "flex", alignItems: "center", gap: 5,
              }}
            >
              <Icons.Pin style={{ width: 11, height: 11, flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {circle.sceneName}
              </span>
            </div>
          )}
        </div>
        <div
          style={{
            width: 36, height: 36, borderRadius: "50%",
            background: SPHERE_INK,
            color: SPHERE_CREAM,
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icons.Arrow style={{ width: 14, height: 14 }} />
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 12 }}>
        <div style={{ display: "flex" }}>
          {top4.map((m, i) => {
            const c = SPHERE_PALETTE[memberColors[i % memberColors.length]]
            return (
              <div
                key={m.id}
                style={{
                  width: 36, height: 36,
                  borderRadius: SPHERE_SHAPES[i % SPHERE_SHAPES.length],
                  overflow: "hidden",
                  background: c.bg,
                  marginLeft: i === 0 ? 0 : -8,
                  border: `2px solid ${SPHERE_CREAM}`,
                  position: "relative",
                }}
              >
                {m.signedUrl ? (
                  <Image src={m.signedUrl} alt={m.name} fill sizes="36px" className="object-cover" />
                ) : (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: c.ink, fontSize: 11, fontWeight: 700 }}>
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            )
          })}
          {circle.memberCount > 4 && (
            <div
              style={{
                width: 36, height: 36, borderRadius: "50%",
                background: SPHERE_BG,
                color: SPHERE_INK,
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: 700, fontSize: 11,
                display: "flex", alignItems: "center", justifyContent: "center",
                marginLeft: -8,
                border: `2px solid ${SPHERE_CREAM}`,
              }}
            >
              +{circle.memberCount - 4}
            </div>
          )}
        </div>
        <div
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 11.5, fontWeight: 600,
            color: SPHERE_INK2,
            display: "flex", alignItems: "center", gap: 5,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5BA672" }} />
          {circle.activeCount} joined
        </div>
      </div>
    </Link>
  )
}
