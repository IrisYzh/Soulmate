import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2, SPHERE_HIGHLIGHT,
  SPHERE_PALETTE, SPHERE_SHAPES,
} from "@/components/sphere/tokens"

export const revalidate = 0

export default async function LandingPage() {
  const currentUser = await getCurrentUser()
  if (currentUser) {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("users")
      .select("id")
      .eq("id", currentUser.id)
      .eq("is_confirmed", true)
      .maybeSingle()
    if (data) redirect("/browse")
  }

  return (
    <main
      style={{
        minHeight: "calc(100dvh - 80px)",
        background: SPHERE_BG,
        position: "relative",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 24px 60px",
        textAlign: "center",
      }}
      className="native-scroll"
    >
      {/* Decorative sphere blobs floating in the bone canvas */}
      <DecorativeBlobs />

      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth: 380,
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* AI badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 12px",
            borderRadius: 999,
            background: SPHERE_CREAM,
            border: `1.5px solid ${SPHERE_INK}`,
            marginBottom: 28,
          }}
        >
          <span
            style={{
              width: 6, height: 6, borderRadius: "50%",
              background: SPHERE_HIGHLIGHT,
            }}
          />
          <span
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 10.5,
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: SPHERE_INK,
              textTransform: "uppercase",
            }}
          >
            ai-powered matching
          </span>
        </div>

        {/* Wordmark */}
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontStyle: "italic",
            fontWeight: 800,
            fontSize: 64,
            lineHeight: 0.95,
            letterSpacing: "-0.035em",
            color: SPHERE_INK,
            marginBottom: 4,
          }}
        >
          soulmate
        </h1>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 24,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              fontWeight: 800,
              fontSize: 11,
              letterSpacing: "0.18em",
              color: "#fff",
              textTransform: "uppercase",
              padding: "3px 9px",
              borderRadius: 6,
              background: SPHERE_HIGHLIGHT,
            }}
          >
            ai
          </span>
        </div>

        {/* Tagline */}
        <p
          style={{
            margin: "0 0 36px",
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: 19,
            lineHeight: 1.4,
            color: SPHERE_INK2,
            letterSpacing: "-0.015em",
            maxWidth: 320,
          }}
        >
          Less swiping. <span style={{ color: SPHERE_INK }}>More meeting.</span>
        </p>

        {/* CTAs */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", marginBottom: 28 }}>
          <Link
            href="/signup"
            className="btn-press"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              width: "100%",
              height: 54,
              borderRadius: 999,
              background: SPHERE_INK,
              color: SPHERE_CREAM,
              fontFamily: "var(--font-inter), sans-serif",
              fontWeight: 600,
              fontSize: 15,
              letterSpacing: "-0.005em",
              textDecoration: "none",
            }}
          >
            get started
            <ArrowRight />
          </Link>
          <Link
            href="/login"
            className="btn-press"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              height: 48,
              borderRadius: 999,
              background: "transparent",
              border: `1.5px solid ${SPHERE_INK}`,
              color: SPHERE_INK,
              fontFamily: "var(--font-inter), sans-serif",
              fontWeight: 600,
              fontSize: 13.5,
              letterSpacing: "-0.005em",
              textDecoration: "none",
            }}
          >
            sign in
          </Link>
        </div>

        {/* Feature chips — small italic Fraunces in sphere palette */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {[
            { label: "2 photos", swatch: "pink" },
            { label: "gpt-4o vision", swatch: "kiwi" },
            { label: "group meetups", swatch: "babyblue" },
          ].map(({ label, swatch }) => {
            const c = SPHERE_PALETTE[swatch] ?? SPHERE_PALETTE.kiwi
            return (
              <span
                key={label}
                style={{
                  fontFamily: "var(--font-fraunces), Georgia, serif",
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: 12.5,
                  color: c.ink,
                  background: c.bg,
                  padding: "4px 12px",
                  borderRadius: 999,
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </span>
            )
          })}
        </div>
      </div>
    </main>
  )
}

// Background — soft asymmetric sphere blobs in the bone canvas, echoing the
// shapes used throughout explore/circles. Positioned absolutely so they sit
// behind the centred content.
function DecorativeBlobs() {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "8%",
          left: "-12%",
          width: 260,
          height: 260,
          borderRadius: SPHERE_SHAPES[0],
          background: SPHERE_PALETTE.pink.bg,
          opacity: 0.55,
          transform: "rotate(-12deg)",
          filter: "blur(0.5px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "12%",
          right: "-14%",
          width: 280,
          height: 280,
          borderRadius: SPHERE_SHAPES[3],
          background: SPHERE_PALETTE.kiwi.bg,
          opacity: 0.45,
          transform: "rotate(8deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "42%",
          right: "8%",
          width: 130,
          height: 130,
          borderRadius: SPHERE_SHAPES[5],
          background: SPHERE_PALETTE.babyblue.bg,
          opacity: 0.5,
          transform: "rotate(-6deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "36%",
          left: "6%",
          width: 80,
          height: 80,
          borderRadius: SPHERE_SHAPES[2],
          background: SPHERE_PALETTE.marigold.bg,
          opacity: 0.6,
          transform: "rotate(14deg)",
        }}
      />
    </div>
  )
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} style={{ width: 15, height: 15 }}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
    </svg>
  )
}
