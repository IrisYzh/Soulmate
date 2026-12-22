"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import * as Icons from "@/components/sphere/icons"
import InfoPoint from "@/components/sphere/InfoPoint"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2,
  SPHERE_SHAPES, TAG_SHAPES, sphereFor, tagLabel,
} from "@/components/sphere/tokens"
import type { LifestyleTag } from "@/lib/types"
import { antonymOf } from "@/lib/tagRules"

const ALL_TAGS: LifestyleTag[] = [
  "artistic", "foodie", "music-lover", "gamer", "anime",
  "bookworm", "crafting", "coffee-lover", "traveler", "outdoorsy",
  "fitness", "homebody", "vegetarian",
  "pet-parent", "lgbtq+",
]

const MIN_TAGS = 3
const MAX_TAGS = 6

interface Props {
  initialTags: LifestyleTag[]
}

export default function VibesEditor({ initialTags }: Props) {
  const router = useRouter()
  const [tags, setTags] = useState<LifestyleTag[]>(initialTags.slice(0, MAX_TAGS))
  const [editing, setEditing] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const remaining = ALL_TAGS.filter((t) => !tags.includes(t))
  const canRemove = tags.length > MIN_TAGS
  const canAdd = tags.length < MAX_TAGS

  function removeTag(tg: LifestyleTag) {
    if (!canRemove) {
      setError(`Keep at least ${MIN_TAGS} vibes.`)
      return
    }
    setError(null)
    setTags((cur) => cur.filter((t) => t !== tg))
  }

  function addTag(tg: LifestyleTag) {
    setError(null)
    setTags((cur) => {
      if (cur.includes(tg)) return cur
      // If adding this tag conflicts with an antonym already selected, drop
      // the antonym to keep the list internally consistent.
      const opp = antonymOf(tg)
      const withoutOpp = opp ? cur.filter((t) => t !== opp) : cur
      if (withoutOpp.length >= MAX_TAGS) {
        setError(`Max ${MAX_TAGS} vibes.`)
        return cur
      }
      return [...withoutOpp, tg]
    })
    setPickerOpen(false)
  }

  async function handleSave() {
    if (tags.length < MIN_TAGS || tags.length > MAX_TAGS) {
      setError(`Pick between ${MIN_TAGS} and ${MAX_TAGS} vibes.`)
      return
    }
    setSaving(true)
    setError(null)
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lifestyleTags: tags }),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      setError(json.error ?? "Failed to save. Try again.")
      setSaving(false)
      return
    }
    setEditing(false)
    setSaving(false)
    router.refresh()
  }

  return (
    <div>
      {/* Section label + edit toggle */}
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
          your vibes
          <InfoPoint label="About your vibes">
            Picked by the AI from a fixed set of 15 vibes, based on your two
            photos. These are what match you with people and circles. Tap edit
            to add or remove one.
          </InfoPoint>
        </div>
        <button
          onClick={() => {
            if (editing) handleSave()
            else setEditing(true)
          }}
          disabled={saving}
          className="btn-press"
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

      {error && (
        <p
          style={{
            margin: "0 0 8px 4px",
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 11.5,
            fontWeight: 600,
            color: "#C2362A",
          }}
        >
          {error}
        </p>
      )}

      {/* Tag grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 10,
          marginBottom: 16,
        }}
      >
        {tags.map((tg, i) => {
          const c = sphereFor(tg)
          const label = tagLabel(tg)
          const sz = label.length >= 10 ? 100 : label.length >= 6 ? 96 : 88
          return (
            <div
              key={tg}
              style={{
                aspectRatio: "1 / 1",
                display: "flex", alignItems: "center", justifyContent: "center",
                position: "relative",
              }}
            >
              <div
                style={{
                  width: sz, height: sz,
                  borderRadius: TAG_SHAPES[i % TAG_SHAPES.length],
                  background: c.bg,
                  color: c.ink,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  textAlign: "center",
                  padding: "6px 10px",
                  fontFamily: "var(--font-inter), sans-serif",
                  fontWeight: 600,
                  fontSize: 14,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.2,
                }}
              >
                {label}
              </div>
              {editing && (
                <button
                  onClick={() => removeTag(tg)}
                  aria-label={`Remove ${label}`}
                  className="btn-press"
                  disabled={!canRemove}
                  style={{
                    position: "absolute",
                    top: 4, right: 4,
                    width: 26, height: 26,
                    borderRadius: "50%",
                    background: SPHERE_INK,
                    border: `2px solid ${SPHERE_BG}`,
                    color: SPHERE_CREAM,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: canRemove ? "pointer" : "not-allowed",
                    padding: 0,
                    opacity: canRemove ? 1 : 0.35,
                  }}
                >
                  <Icons.Close style={{ width: 10, height: 10 }} />
                </button>
              )}
            </div>
          )
        })}
        {editing && canAdd && remaining.length > 0 && (
          <button
            onClick={() => setPickerOpen(true)}
            className="btn-press"
            style={{
              aspectRatio: "1 / 1",
              border: `2px dashed ${SPHERE_INK}`,
              borderRadius: SPHERE_SHAPES[tags.length % SPHERE_SHAPES.length],
              background: "transparent",
              color: SPHERE_INK,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
              margin: "0 6px",
            }}
            aria-label="Add a vibe"
          >
            <Icons.Plus style={{ width: 20, height: 20 }} />
          </button>
        )}
      </div>

      {/* Picker sheet */}
      {pickerOpen && (
        <>
          <div
            onClick={() => setPickerOpen(false)}
            className="sphere-backdrop-enter"
            style={{
              position: "fixed", inset: 0, zIndex: 50,
              background: "rgba(23,20,21,0.32)",
            }}
          />
          <div
            style={{
              position: "fixed",
              left: "50%", bottom: 32,
              transform: "translateX(-50%)",
              width: "min(360px, 86vw)",
              background: SPHERE_CREAM,
              border: `1.5px solid ${SPHERE_INK}`,
              borderRadius: 22,
              padding: "18px 20px 20px",
              zIndex: 51,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-fraunces), Georgia, serif",
                fontWeight: 800,
                fontStyle: "italic",
                fontSize: 22,
                color: SPHERE_INK,
                letterSpacing: "-0.02em",
                marginBottom: 4,
              }}
            >
              add a vibe.
            </div>
            <div
              style={{
                fontFamily: "var(--font-inter), sans-serif",
                fontSize: 12,
                color: SPHERE_INK2,
                marginBottom: 12,
              }}
            >
              {tags.length} of {MAX_TAGS} picked
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {remaining.map((tg) => {
                const c = sphereFor(tg)
                return (
                  <button
                    key={tg}
                    onClick={() => addTag(tg)}
                    className="btn-press"
                    style={{
                      fontFamily: "var(--font-inter), sans-serif",
                      fontWeight: 600,
                      fontSize: 13,
                      color: c.ink,
                      background: c.bg,
                      padding: "7px 14px",
                      borderRadius: 999,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    {tagLabel(tg)}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
