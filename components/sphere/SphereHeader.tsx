"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import * as Icons from "./icons"
import { SPHERE_BG, SPHERE_CREAM, SPHERE_HIGHLIGHT, SPHERE_INK, SPHERE_INK2 } from "./tokens"

interface Props {
  avatarSrc?: string | null
  userHandle?: string
  userCity?: string
  onAvatarClick?: () => void
  /** Optional href — if set, avatar is a Link. */
  avatarHref?: string
}

export default function SphereHeader({
  avatarSrc,
  userHandle,
  userCity,
  onAvatarClick,
  avatarHref,
}: Props) {
  const [menuOpen, setMenuOpen] = useState(false)

  const avatarInner = (
    <div
      style={{
        width: 50, height: 50, borderRadius: 14,
        overflow: "hidden",
        border: `2px solid ${SPHERE_INK}`,
        background: SPHERE_BG,
        position: "relative",
        flexShrink: 0,
      }}
    >
      {avatarSrc ? (
        <Image src={avatarSrc} alt="me" fill className="object-cover" sizes="50px" />
      ) : (
        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: SPHERE_INK2 }}>
          <Icons.User style={{ width: 22, height: 22 }} />
        </div>
      )}
    </div>
  )

  return (
    <div
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 20px 6px",
        flexShrink: 0,
        position: "relative",
      }}
    >
      <button
        onClick={() => setMenuOpen((o) => !o)}
        aria-label="Open menu"
        style={{
          width: 38, height: 38, borderRadius: 12,
          background: menuOpen ? SPHERE_INK : "transparent",
          border: `1.5px solid ${SPHERE_INK}`,
          color: menuOpen ? SPHERE_CREAM : SPHERE_INK,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", padding: 0,
          flexShrink: 0,
        }}
      >
        <Icons.Menu style={{ width: 18, height: 18 }} />
      </button>

      <h1
        style={{
          margin: 0,
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontWeight: 700,
          fontStyle: "italic",
          fontSize: 26,
          letterSpacing: "-0.025em",
          color: SPHERE_INK,
        }}
      >
        soulmate
        <span
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontStyle: "normal",
            fontWeight: 800,
            fontSize: 10,
            letterSpacing: "0.14em",
            color: "#fff",
            textTransform: "uppercase",
            padding: "2px 6px",
            borderRadius: 5,
            background: SPHERE_HIGHLIGHT,
            marginLeft: 6,
            verticalAlign: "middle",
          }}
        >
          ai
        </span>
      </h1>

      {avatarHref ? (
        <Link href={avatarHref} aria-label="My profile" style={{ display: "flex" }}>
          {avatarInner}
        </Link>
      ) : (
        <button
          onClick={onAvatarClick}
          aria-label="My profile"
          style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
        >
          {avatarInner}
        </button>
      )}

      {menuOpen && (
        <SettingsDrawer
          onClose={() => setMenuOpen(false)}
          handle={userHandle ?? null}
          city={userCity ?? null}
        />
      )}
    </div>
  )
}

function SettingsDrawer({
  onClose,
  handle,
  city,
}: {
  onClose: () => void
  handle: string | null
  city: string | null
}) {
  const handleLine = [handle ? `@${handle}` : null, city || null].filter(Boolean).join(" · ")
  const router = useRouter()

  const items: { Icon: (p: React.SVGProps<SVGSVGElement>) => React.JSX.Element; label: string; sub: string; href?: string }[] = [
    { Icon: Icons.Edit,     label: "Edit profile",      sub: "Name, age, photos",       href: "/me" },
    { Icon: Icons.Bell,     label: "Notifications",     sub: "Manage what pings you" },
    { Icon: Icons.Shield,   label: "Privacy",           sub: "Who sees your vibes" },
    { Icon: Icons.Settings, label: "Account settings",  sub: "Email, password, plan" },
    { Icon: Icons.Help,     label: "Help & support",    sub: "FAQ, contact us" },
  ]

  async function handleSignOut() {
    onClose()
    const supabase = createBrowserClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  return (
    <>
      <div
        onClick={onClose}
        className="sphere-backdrop-enter"
        style={{
          // Must sit above the bottom nav (Tailwind z-50) so the drawer fully
          // covers the screen, including the area the nav lives in.
          position: "fixed", inset: 0, zIndex: 70,
          background: "rgba(23,20,21,0.32)",
        }}
      />
      <div
        className="sphere-drawer-enter"
        style={{
          position: "fixed",
          top: 0, left: 0, bottom: 0,
          width: "76%",
          maxWidth: 300,
          background: SPHERE_CREAM,
          zIndex: 71,
          display: "flex", flexDirection: "column",
          borderRadius: "0 28px 28px 0",
          overflow: "hidden",
        }}
      >
        <div style={{ padding: "52px 24px 20px", background: SPHERE_INK, flexShrink: 0 }}>
          <div
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontWeight: 800,
              fontStyle: "italic",
              fontSize: 28,
              letterSpacing: "-0.03em",
              color: SPHERE_CREAM,
              lineHeight: 1,
            }}
          >
            soulmate
            <span
              style={{
                fontFamily: "var(--font-inter), sans-serif",
                fontStyle: "normal",
                fontWeight: 800,
                fontSize: 10,
                letterSpacing: "0.14em",
                color: SPHERE_INK,
                textTransform: "uppercase",
                padding: "2px 6px",
                borderRadius: 5,
                background: SPHERE_HIGHLIGHT,
                marginLeft: 7,
                verticalAlign: "middle",
              }}
            >
              ai
            </span>
          </div>
          {handleLine && (
            <div
              style={{
                fontFamily: "var(--font-inter), sans-serif",
                fontSize: 12.5,
                fontWeight: 500,
                color: "rgba(244,235,222,0.6)",
                marginTop: 8,
                letterSpacing: "-0.005em",
              }}
            >
              {handleLine}
            </div>
          )}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "10px 10px 0" }} className="sphere-scroll">
          {items.map(({ Icon, label, sub, href }, i) => {
            const inner = (
              <>
                <div
                  style={{
                    width: 36, height: 36, borderRadius: 11,
                    background: SPHERE_BG,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon style={{ width: 17, height: 17, color: SPHERE_INK }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontFamily: "var(--font-inter), sans-serif",
                      fontWeight: 600, fontSize: 14,
                      color: SPHERE_INK,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-inter), sans-serif",
                      fontSize: 11.5,
                      color: SPHERE_INK2,
                      marginTop: 1,
                    }}
                  >
                    {sub}
                  </div>
                </div>
              </>
            )

            const sharedStyle: React.CSSProperties = {
              width: "100%",
              display: "flex", alignItems: "center", gap: 14,
              padding: "12px 14px",
              background: "transparent", border: "none",
              cursor: "pointer", borderRadius: 14,
              color: SPHERE_INK, textAlign: "left",
              textDecoration: "none",
            }

            if (href) {
              return (
                <Link key={i} href={href} onClick={onClose} style={sharedStyle}>
                  {inner}
                </Link>
              )
            }
            return (
              <button key={i} onClick={onClose} style={sharedStyle}>
                {inner}
              </button>
            )
          })}
        </div>

        <div style={{ padding: "10px 10px 28px", flexShrink: 0 }}>
          <div style={{ height: 1, background: "rgba(23,20,21,0.08)", margin: "0 6px 10px" }} />
          <button
            onClick={handleSignOut}
            style={{
              width: "100%",
              display: "flex", alignItems: "center", gap: 14,
              padding: "12px 14px",
              background: "transparent", border: "none",
              cursor: "pointer", borderRadius: 14,
              color: "#C2362A", textAlign: "left",
            }}
          >
            <div
              style={{
                width: 36, height: 36, borderRadius: 11,
                background: "rgba(194,54,42,0.10)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Icons.SignOut style={{ width: 17, height: 17 }} />
            </div>
            <div
              style={{
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: 600, fontSize: 14,
                letterSpacing: "-0.01em",
              }}
            >
              Sign out
            </div>
          </button>
        </div>
      </div>
    </>
  )
}
