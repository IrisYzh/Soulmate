"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import type { GenerateProfileResponse } from "@/lib/types"

type Stage = "loading" | "ready" | "saving" | "error"

interface Props {
  facePhotoPath: string
  spacePhotoPath: string
  // Signed URLs are generated server-side and passed as props rather than
  // returned in the /api/generate-profile response (see BUG-03 fix).
  facePhotoUrl: string
  spacePhotoUrl: string
}

export default function ConfirmProfileClient({
  facePhotoPath, spacePhotoPath, facePhotoUrl, spacePhotoUrl,
}: Props) {
  const router = useRouter()
  const [stage, setStage] = useState<Stage>("loading")
  const [data, setData] = useState<GenerateProfileResponse | null>(null)
  const [editedProfile, setEditedProfile] = useState("")
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    generateProfile()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function generateProfile() {
    setStage("loading")
    setErrorMsg(null)

    try {
      const res = await fetch("/api/generate-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facePhotoPath, spacePhotoPath }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? "Failed to generate profile.")

      const generated = json as GenerateProfileResponse
      setData(generated)
      setEditedProfile(generated.profile)
      setStage("ready")
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.")
      setStage("error")
    }
  }

  async function handleConfirm() {
    if (!data) return
    setStage("saving")
    setErrorMsg(null)

    try {
      const res = await fetch("/api/confirm-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facePhotoPath,
          spacePhotoPath,
          aiProfile: editedProfile.trim() || data.profile,
          lifestyleTags: data.predefined_tags,
          lifeClues: data.life_clues ?? [],
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? "Failed to save profile.")

      router.push(`/me`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save. Please try again.")
      setStage("ready")
    }
  }

  if (stage === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Spinner className="w-8 h-8" style={{ color: "#3BBEF4" }} />
        <p className="text-sm" style={{ color: "#5C6A7A" }}>Analyzing your photos…</p>
        <p className="text-xs" style={{ color: "#9EAAB8" }}>This usually takes 5–15 seconds.</p>
      </div>
    )
  }

  if (stage === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6">
        <p className="text-sm text-center max-w-sm" style={{ color: "#DC2626" }}>{errorMsg}</p>
        <button
          onClick={generateProfile}
          className="btn-press px-6 py-3 rounded-2xl text-sm font-bold text-white"
          style={{ background: "linear-gradient(135deg, #3BBEF4, #0899D8)", boxShadow: "0 6px 20px rgba(59,190,244,0.35)" }}
        >
          Try Again
        </button>
      </div>
    )
  }

  const isSaving = stage === "saving"

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      {/* Photos */}
      <div className="grid grid-cols-2 gap-3">
        <div className="relative rounded-2xl overflow-hidden h-44"
          style={{ border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}>
          <Image src={facePhotoUrl} alt="Your face photo" fill className="object-cover" />
          <div style={{
            position: "absolute", bottom: "8px", left: "8px",
            fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em",
            color: "rgba(255,255,255,0.9)", textTransform: "uppercase",
            background: "rgba(0,0,0,0.28)", backdropFilter: "blur(6px)",
            padding: "2px 8px", borderRadius: "20px"
          }}>Face</div>
        </div>
        <div className="relative rounded-2xl overflow-hidden h-44"
          style={{ border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}>
          <Image src={spacePhotoUrl} alt="Your space photo" fill className="object-cover" />
          <div style={{
            position: "absolute", bottom: "8px", left: "8px",
            fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em",
            color: "rgba(255,255,255,0.9)", textTransform: "uppercase",
            background: "rgba(0,0,0,0.28)", backdropFilter: "blur(6px)",
            padding: "2px 8px", borderRadius: "20px"
          }}>Space</div>
        </div>
      </div>

      {/* Editable AI profile */}
      <div style={{
        borderRadius: "20px", padding: "16px 20px",
        background: "#FFFFFF",
        boxShadow: "0 4px 20px rgba(14,116,180,0.08)",
        border: "1px solid rgba(0,0,0,0.06)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "10px" }}>
          <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34D399", display: "inline-block" }} />
          <span style={{ fontSize: "10px", fontWeight: 800, letterSpacing: "0.09em", color: "#34D399", textTransform: "uppercase" }}>
            AI Deep Dive — feel free to edit
          </span>
        </div>
        <textarea
          value={editedProfile}
          onChange={(e) => setEditedProfile(e.target.value)}
          disabled={isSaving}
          rows={4}
          style={{
            width: "100%", background: "transparent",
            color: "#1A1A2E", fontSize: "15px", lineHeight: "1.7",
            resize: "none", outline: "none",
            opacity: isSaving ? 0.5 : 1,
          }}
          placeholder="Your profile will appear here…"
        />
      </div>

      {/* Tags */}
      <div style={{
        borderRadius: "20px", padding: "16px 20px",
        background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)",
        boxShadow: "0 4px 20px rgba(14,116,180,0.08)",
      }}>
        <p style={{ fontSize: "10px", fontWeight: 800, letterSpacing: "0.09em", color: "#9EAAB8", textTransform: "uppercase", marginBottom: "10px" }}>
          Lifestyle Vibe
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {data!.predefined_tags.map((tag) => (
            <span key={tag} style={{
              padding: "5px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: 600,
              background: "rgba(59,190,244,0.12)", color: "#0899D8", textTransform: "capitalize",
            }}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="px-4 py-3 rounded-xl text-sm"
          style={{ background: "#FEF2F2", border: "1px solid #FECACA", color: "#DC2626" }}>
          {errorMsg}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-2">
        <button
          onClick={handleConfirm}
          disabled={isSaving}
          className="btn-press w-full py-3.5 rounded-2xl font-bold text-sm text-white"
          style={
            isSaving
              ? { background: "#E5F6FD", color: "#9EAAB8", cursor: "not-allowed" }
              : { background: "linear-gradient(135deg, #3BBEF4, #0899D8)", boxShadow: "0 6px 20px rgba(59,190,244,0.35)" }
          }
        >
          {isSaving ? (
            <span className="flex items-center justify-center gap-2">
              <Spinner className="w-4 h-4" /> Saving…
            </span>
          ) : (
            "Confirm & Save →"
          )}
        </button>
        <button
          onClick={generateProfile}
          disabled={isSaving}
          className="btn-press w-full py-3.5 rounded-2xl font-semibold text-sm"
          style={{
            background: "rgba(0,0,0,0.04)",
            color: "#5C6A7A",
            border: "1px solid rgba(0,0,0,0.08)",
            opacity: isSaving ? 0.4 : 1,
            cursor: isSaving ? "not-allowed" : "pointer",
          }}
        >
          Regenerate
        </button>
      </div>
    </div>
  )
}

function Spinner({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`animate-spin ${className ?? "w-4 h-4"}`} fill="none" viewBox="0 0 24 24" style={style}>
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}
