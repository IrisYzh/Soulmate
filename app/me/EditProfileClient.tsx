"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import * as Icons from "@/components/sphere/icons"
import InfoPoint from "@/components/sphere/InfoPoint"
import { SPHERE_CREAM, SPHERE_INK, SPHERE_INK2 } from "@/components/sphere/tokens"

interface Props {
  initialProfile: string
  city: string | null
  age: number | null
}

export default function EditProfileClient({ initialProfile, city, age }: Props) {
  const soulChip =
    city && age != null ? `${city} · ${age}`
      : city ? city
      : age != null ? `${age}`
      : "your soulmate vibe"
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [profile, setProfile] = useState(initialProfile)
  const [draft, setDraft] = useState(initialProfile)
  const [saving, setSaving] = useState(false)
  const [rewriting, setRewriting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Ask GPT-4o for a new intro from the two saved photos — no re-shoot needed.
  // Replaces the current text, including anything typed but not yet saved.
  async function handleRewrite() {
    setRewriting(true)
    setError(null)
    const res = await fetch("/api/rewrite-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: "soul" }),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || typeof json.profile !== "string") {
      setError(json.error ?? "Couldn't rewrite right now. Try again.")
      setRewriting(false)
      return
    }
    setProfile(json.profile)
    setDraft(json.profile)
    setEditing(false)
    setRewriting(false)
    router.refresh()
  }

  async function handleSave() {
    const text = draft.trim()
    if (!text || text === profile) {
      setEditing(false)
      return
    }
    setSaving(true)
    setError(null)
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aiProfile: text }),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      setError(json.error ?? "Failed to save. Please try again.")
      setSaving(false)
      return
    }
    setProfile(text)
    setEditing(false)
    setSaving(false)
    router.refresh()
  }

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
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 11, fontWeight: 700,
            letterSpacing: "0.10em",
            color: SPHERE_INK2,
            textTransform: "uppercase",
            position: "relative",
            display: "inline-flex", alignItems: "center", gap: 6,
          }}
        >
          your soul
          <InfoPoint label="About your soul">
            Written by the AI from your two photos. It reads you and your world
            and turns them into a short intro. Tap rewrite for a new one, or
            edit it yourself.
          </InfoPoint>
        </div>
        <div style={{ display: "inline-flex", gap: 6 }}>
        <button
          onClick={handleRewrite}
          className="btn-press"
          disabled={saving || rewriting}
          style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "4px 10px",
            borderRadius: 999,
            background: "transparent",
            border: `1.2px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600,
            fontSize: 10.5,
            letterSpacing: "-0.005em",
            cursor: saving || rewriting ? "not-allowed" : "pointer",
            opacity: saving || rewriting ? 0.5 : 1,
          }}
        >
          <Icons.Refresh aria-hidden="true" style={{ width: 10, height: 10 }} />
          {rewriting ? "rewriting…" : "rewrite"}
        </button>
        <button
          onClick={() => {
            if (editing) handleSave()
            else { setDraft(profile); setEditing(true) }
          }}
          className="btn-press"
          disabled={saving || rewriting}
          style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "4px 10px",
            borderRadius: 999,
            background: editing ? SPHERE_INK : "transparent",
            border: `1.2px solid ${SPHERE_INK}`,
            color: editing ? SPHERE_CREAM : SPHERE_INK,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600,
            fontSize: 10.5,
            letterSpacing: "-0.005em",
            cursor: "pointer",
            opacity: saving ? 0.5 : 1,
          }}
        >
          <Icons.Edit style={{ width: 10, height: 10 }} />
          {saving ? "saving…" : editing ? "done" : "edit"}
        </button>
        </div>
      </div>

      <div
        style={{
          background: SPHERE_CREAM,
          borderRadius: 20,
          padding: "16px 18px 18px",
          border: editing ? `1.5px solid ${SPHERE_INK}` : "1.5px solid transparent",
          opacity: rewriting ? 0.5 : 1,
          transition: "opacity 0.2s",
        }}
      >
        <div style={{ display: "inline-flex", marginBottom: 10 }}>
          <span
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 12,
              color: SPHERE_INK,
              background: "#F1B5DE",
              padding: "3px 11px",
              borderRadius: 999,
            }}
          >
            {soulChip}
          </span>
        </div>
        {editing ? (
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={saving || rewriting}
            autoFocus
            style={{
              width: "100%",
              minHeight: 110,
              resize: "vertical",
              border: "none",
              outline: "none",
              background: "transparent",
              color: SPHERE_INK,
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontSize: 16,
              fontWeight: 500,
              lineHeight: 1.4,
              letterSpacing: "-0.01em",
              padding: 0,
            }}
          />
        ) : (
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontSize: 16,
              fontWeight: 500,
              lineHeight: 1.4,
              color: SPHERE_INK,
              letterSpacing: "-0.01em",
            }}
          >
            {profile}
          </p>
        )}
        {error && (
          <p
            style={{
              fontSize: 11,
              color: "#C2362A",
              fontFamily: "var(--font-inter), sans-serif",
              marginTop: 8,
            }}
          >
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
