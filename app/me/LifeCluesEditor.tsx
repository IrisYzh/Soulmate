"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import * as Icons from "@/components/sphere/icons"
import InfoPoint from "@/components/sphere/InfoPoint"
import LifeClueChips from "@/components/sphere/LifeClueChips"
import { SPHERE_CREAM, SPHERE_INK, SPHERE_INK2 } from "@/components/sphere/tokens"
import { sanitizeLifeClues } from "@/lib/vibes"

interface Props {
  initialClues: string[]
}

/**
 * "your life clues" on the Me page.
 *
 *   rewrite → GPT-4o writes a new set from the two saved photos (replaces
 *             whatever is there, including clues the user wrote).
 *   edit    → remove a clue with ×, or write your own; saved on "done".
 *
 * Life clues are display-only. Nothing here affects matching or circles.
 */
export default function LifeCluesEditor({ initialClues }: Props) {
  const router = useRouter()
  const [clues, setClues] = useState<string[]>(sanitizeLifeClues(initialClues))
  const [saved, setSaved] = useState<string[]>(sanitizeLifeClues(initialClues))
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState<null | "saving" | "rewriting">(null)
  const [error, setError] = useState<string | null>(null)

  async function handleSave() {
    const unchanged =
      clues.length === saved.length && clues.every((c, i) => c === saved[i])
    if (unchanged) {
      setEditing(false)
      return
    }
    setBusy("saving")
    setError(null)
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lifeClues: clues }),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      setError(json.error ?? "Failed to save. Try again.")
      setBusy(null)
      return
    }
    setSaved(clues)
    setEditing(false)
    setBusy(null)
    router.refresh()
  }

  async function handleRewrite() {
    setBusy("rewriting")
    setError(null)
    const res = await fetch("/api/rewrite-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "clues" }),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || !Array.isArray(json.life_clues)) {
      setError(json.error ?? "Couldn't rewrite right now. Try again.")
      setBusy(null)
      return
    }
    const next = sanitizeLifeClues(json.life_clues)
    setClues(next)
    setSaved(next)
    setBusy(null)
    router.refresh()
  }

  const pill = (active: boolean): React.CSSProperties => ({
    display: "inline-flex", alignItems: "center", gap: 5,
    padding: "4px 10px",
    borderRadius: 999,
    background: active ? SPHERE_INK : "transparent",
    border: `1.2px solid ${SPHERE_INK}`,
    color: active ? SPHERE_CREAM : SPHERE_INK,
    fontFamily: "var(--font-inter), sans-serif",
    fontWeight: 600,
    fontSize: 10.5,
    letterSpacing: "-0.005em",
    cursor: busy ? "not-allowed" : "pointer",
    opacity: busy ? 0.5 : 1,
  })

  return (
    <div>
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          margin: "0 0 10px 4px",
        }}
      >
        <div
          style={{
            position: "relative",
            display: "inline-flex", alignItems: "center", gap: 6,
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 11, fontWeight: 700,
            letterSpacing: "0.10em",
            color: SPHERE_INK2,
            textTransform: "uppercase",
          }}
        >
          <Icons.Spark aria-hidden="true" style={{ width: 13, height: 13 }} />
          your life clues
          <InfoPoint label="What are life clues?">
            Written by the AI from your two photos, for you alone.
            People see them on your card. They are never used for matching.
          </InfoPoint>
        </div>
        <div style={{ display: "inline-flex", gap: 6 }}>
          <button
            type="button"
            onClick={handleRewrite}
            disabled={!!busy}
            className="btn-press"
            style={pill(false)}
          >
            <Icons.Refresh aria-hidden="true" style={{ width: 10, height: 10 }} />
            {busy === "rewriting" ? "rewriting…" : "rewrite"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (editing) handleSave()
              else setEditing(true)
            }}
            disabled={!!busy}
            className="btn-press"
            style={pill(editing)}
          >
            <Icons.Edit aria-hidden="true" style={{ width: 10, height: 10 }} />
            {busy === "saving" ? "saving…" : editing ? "done" : "edit"}
          </button>
        </div>
      </div>

      <div
        style={{
          background: SPHERE_CREAM,
          borderRadius: 20,
          padding: "14px 16px",
          border: editing ? `1.5px solid ${SPHERE_INK}` : "1.5px solid transparent",
          opacity: busy === "rewriting" ? 0.5 : 1,
          transition: "opacity 0.2s",
        }}
      >
        <LifeClueChips
          clues={clues}
          editing={editing}
          onChange={setClues}
          disabled={!!busy}
          emptyText="No clues yet. Tap rewrite or edit."
        />
        {error && (
          <p
            style={{
              margin: "10px 0 0",
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 11.5, fontWeight: 600,
              color: "#C2362A",
            }}
          >
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
