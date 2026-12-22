"use client"

import { useId, useState } from "react"
import * as Icons from "./icons"
import { SPHERE_CREAM, SPHERE_INK, SPHERE_INK2 } from "./tokens"
import { LIFE_CLUES_MAX, LIFE_CLUE_MAX_LENGTH, cleanLifeClue } from "@/lib/vibes"

/**
 * Life clues as dashed, italic serif chips. The look is deliberately different
 * from the filled library-vibe blobs so the two are never confused: vibes are
 * matched, clues are only shown.
 *
 * Read-only by default. Pass `editing` and `onChange` to let the user remove a
 * clue with × or write their own (up to LIFE_CLUES_MAX).
 */
export default function LifeClueChips({
  clues,
  editing = false,
  onChange,
  disabled = false,
  size = "md",
  emptyText,
}: {
  clues: string[]
  editing?: boolean
  onChange?: (next: string[]) => void
  disabled?: boolean
  size?: "sm" | "md"
  emptyText?: string
}) {
  const [draft, setDraft] = useState("")
  const inputId = useId()
  const canEdit = editing && !!onChange
  const canAdd = clues.length < LIFE_CLUES_MAX
  const fontSize = size === "sm" ? 12.5 : 14
  const padY = size === "sm" ? 4 : 5
  const padX = size === "sm" ? 11 : 13

  function addClue(e: React.FormEvent) {
    e.preventDefault()
    const clue = cleanLifeClue(draft)
    if (!clue || !canAdd || !onChange) return
    if (!clues.some((c) => c.toLowerCase() === clue.toLowerCase())) {
      onChange([...clues, clue])
    }
    setDraft("")
  }

  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: size === "sm" ? 6 : 7 }}>
        {clues.map((clue) => (
          <span
            key={clue}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize,
              color: SPHERE_INK,
              border: `1.2px dashed ${SPHERE_INK2}`,
              padding: canEdit ? `${padY - 1}px 5px ${padY - 1}px ${padX}px` : `${padY}px ${padX}px`,
              borderRadius: 999,
              maxWidth: "100%",
            }}
          >
            {clue}
            {canEdit && (
              <button
                type="button"
                onClick={() => onChange!(clues.filter((c) => c !== clue))}
                aria-label={`Remove ${clue}`}
                disabled={disabled}
                className="btn-press"
                style={{
                  width: 22, height: 22, borderRadius: "50%",
                  background: SPHERE_INK, border: "none", color: SPHERE_CREAM,
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                  cursor: disabled ? "not-allowed" : "pointer",
                  padding: 0, flexShrink: 0,
                  opacity: disabled ? 0.5 : 1,
                }}
              >
                <Icons.Close aria-hidden="true" style={{ width: 9, height: 9 }} />
              </button>
            )}
          </span>
        ))}
        {!canEdit && clues.length === 0 && emptyText && (
          <span
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontSize,
              color: SPHERE_INK2,
            }}
          >
            {emptyText}
          </span>
        )}
      </div>

      {canEdit && (canAdd ? (
        <form onSubmit={addClue} style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <label
            htmlFor={inputId}
            style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
          >
            Write your own life clue
          </label>
          <input
            id={inputId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={LIFE_CLUE_MAX_LENGTH}
            disabled={disabled}
            placeholder="write your own clue"
            style={{
              flex: 1, minWidth: 0, height: 36,
              border: `1.5px solid ${SPHERE_INK}`,
              borderRadius: 999,
              background: "transparent",
              padding: "0 14px",
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontSize: 14, color: SPHERE_INK,
              outline: "none",
            }}
          />
          <button
            type="submit"
            aria-label="Add clue"
            disabled={disabled || !draft.trim()}
            className="btn-press"
            style={{
              width: 36, height: 36, borderRadius: "50%",
              background: SPHERE_INK, border: "none", color: SPHERE_CREAM,
              display: "inline-flex", alignItems: "center", justifyContent: "center",
              cursor: draft.trim() && !disabled ? "pointer" : "default",
              opacity: draft.trim() && !disabled ? 1 : 0.4,
              padding: 0, flexShrink: 0,
            }}
          >
            <Icons.Plus aria-hidden="true" style={{ width: 16, height: 16 }} />
          </button>
        </form>
      ) : (
        <p
          style={{
            margin: "10px 0 0",
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 12, fontWeight: 600, color: SPHERE_INK,
          }}
        >
          {LIFE_CLUES_MAX} of {LIFE_CLUES_MAX} clues. Remove one to write your own.
        </p>
      ))}
    </div>
  )
}
