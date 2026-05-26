"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import * as Icons from "./sphere/icons"
import { SPHERE_CREAM, SPHERE_INK } from "./sphere/tokens"

interface Tab {
  id: string
  label: string
  href: string
  match: (p: string) => boolean
  Icon: (p: React.SVGProps<SVGSVGElement>) => React.JSX.Element
}

const TABS: Tab[] = [
  {
    id: "explore",
    label: "explore",
    href: "/browse",
    match: (p) => p === "/" || p.startsWith("/browse") || p.startsWith("/profile"),
    Icon: Icons.Compass,
  },
  {
    id: "circle",
    label: "circle",
    href: "/group",
    match: (p) => p.startsWith("/group"),
    Icon: Icons.Users,
  },
  {
    id: "me",
    label: "me",
    href: "/me",
    match: (p) => p === "/me" || p.startsWith("/upload"),
    Icon: Icons.User,
  },
]

export default function BottomNav() {
  const pathname = usePathname()

  // Hide on auth screens only — chat keeps the nav so you can switch tabs.
  if (pathname === "/login" || pathname === "/signup") {
    return null
  }

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center"
      style={{
        padding: "10px 18px 18px",
        background: "linear-gradient(180deg, rgba(242,237,227,0) 0%, var(--bone) 60%)",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          background: SPHERE_CREAM,
          border: `1.5px solid ${SPHERE_INK}`,
          borderRadius: 999,
          padding: 5,
          gap: 4,
          pointerEvents: "auto",
        }}
      >
        {TABS.map((tab) => {
          const active = tab.match(pathname)
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className="btn-press"
              style={{
                padding: "9px 16px",
                borderRadius: 999,
                background: active ? SPHERE_INK : "transparent",
                color: active ? SPHERE_CREAM : SPHERE_INK,
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: 600,
                fontSize: 12.5,
                letterSpacing: "-0.005em",
                textDecoration: "none",
                transition: "all 0.22s",
              }}
            >
              <tab.Icon style={{ width: 15, height: 15 }} />
              {tab.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
