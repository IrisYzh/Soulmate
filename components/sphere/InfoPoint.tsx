"use client"

import { useState } from "react"
import { SPHERE_CREAM, SPHERE_INK } from "./tokens"

/**
 * Small "?" info point that sits beside a section label. Tap to open a short
 * explanation; tap again or anywhere else to close.
 *
 * The bubble is absolutely positioned against the nearest positioned ancestor,
 * so give the label wrapper `position: relative` and the bubble lines up with
 * the label's left edge.
 */
export default function InfoPoint({
  label,
  children,
}: {
  /** Accessible name, e.g. "What are life clues?" */
  label: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={label}
        aria-expanded={open}
        style={{
          width: 15, height: 15, borderRadius: "50%",
          background: open ? SPHERE_INK : "transparent",
          border: `1.1px solid ${SPHERE_INK}`,
          color: open ? SPHERE_CREAM : SPHERE_INK,
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 9.5, fontWeight: 700, lineHeight: 1,
          letterSpacing: 0,
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", padding: 0, flexShrink: 0,
        }}
      >
        ?
      </button>
      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 20 }}
          />
          <div
            role="note"
            style={{
              position: "absolute", top: "calc(100% + 8px)", left: 0,
              width: 252, zIndex: 21,
              background: SPHERE_INK, color: SPHERE_CREAM,
              borderRadius: 14,
              padding: "11px 13px 12px",
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 12, fontWeight: 500, lineHeight: 1.45,
              letterSpacing: 0, textTransform: "none", textAlign: "left",
            }}
          >
            {children}
          </div>
        </>
      )}
    </>
  )
}
