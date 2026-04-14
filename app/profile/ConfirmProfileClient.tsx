"use client"

// Issue #3: Confirmation screen shown after photo upload.
// 1. On mount: calls /api/generate-profile → shows AI-generated profile + tags
// 2. User can edit the profile text before confirming
// 3. User clicks "Confirm & Save" → calls /api/confirm-profile → redirects to /profile?id=

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import type { GenerateProfileResponse } from "@/lib/types"

type Stage = "loading" | "ready" | "saving" | "error"

interface Props {
  facePhotoPath: string
  spacePhotoPath: string
}

export default function ConfirmProfileClient({ facePhotoPath, spacePhotoPath }: Props) {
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
          customTags: data.custom_tags,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? "Failed to save profile.")

      router.push(`/profile?id=${json.userId}`)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save. Please try again.")
      setStage("ready")
    }
  }

  // ── Loading ──────────────────────────────────────────────
  if (stage === "loading") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Spinner className="w-8 h-8 text-gray-400" />
        <p className="text-gray-500 text-sm">Analyzing your photos…</p>
        <p className="text-gray-400 text-xs">This usually takes 5–15 seconds.</p>
      </div>
    )
  }

  // ── Error ────────────────────────────────────────────────
  if (stage === "error") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6">
        <p className="text-red-500 text-sm text-center max-w-sm">{errorMsg}</p>
        <button
          onClick={generateProfile}
          className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-sm hover:bg-gray-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  // ── Ready / Saving ───────────────────────────────────────
  const isSaving = stage === "saving"

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* Photos */}
      <div className="grid grid-cols-2 gap-3">
        <div className="relative rounded-2xl overflow-hidden h-44">
          <Image src={data!.facePhotoUrl} alt="Your face photo" fill className="object-cover" />
        </div>
        <div className="relative rounded-2xl overflow-hidden h-44">
          <Image src={data!.spacePhotoUrl} alt="Your space photo" fill className="object-cover" />
        </div>
      </div>

      {/* Editable AI profile */}
      <div className="bg-gray-50 rounded-2xl p-5">
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">
          AI Profile <span className="normal-case text-gray-300">— feel free to edit</span>
        </p>
        <textarea
          value={editedProfile}
          onChange={(e) => setEditedProfile(e.target.value)}
          disabled={isSaving}
          rows={4}
          className="w-full bg-transparent text-gray-800 leading-relaxed text-[15px] resize-none outline-none placeholder:text-gray-300 disabled:opacity-60"
          placeholder="Your profile will appear here…"
        />
      </div>

      {/* Tags */}
      <div className="space-y-3">
        {/* Predefined tags — dark */}
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Lifestyle</p>
          <div className="flex flex-wrap gap-2">
            {data!.predefined_tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1.5 bg-gray-900 text-white rounded-full text-sm capitalize"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Custom tags — amber */}
        {data!.custom_tags.length > 0 && (
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Just me</p>
            <div className="flex flex-wrap gap-2">
              {data!.custom_tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1.5 bg-amber-100 text-amber-800 rounded-full text-sm capitalize"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Error after save attempt */}
      {errorMsg && (
        <p className="text-red-500 text-sm bg-red-50 rounded-xl px-4 py-3">{errorMsg}</p>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3 pt-2">
        <button
          onClick={handleConfirm}
          disabled={isSaving}
          className={`w-full py-3 rounded-xl font-medium text-sm transition-colors ${
            isSaving
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-gray-900 text-white hover:bg-gray-700"
          }`}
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
          className="w-full py-3 rounded-xl font-medium text-sm border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Regenerate
        </button>
      </div>
    </div>
  )
}

function Spinner({ className }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className ?? "w-4 h-4"}`} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}
