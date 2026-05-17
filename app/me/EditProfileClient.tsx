"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"

interface Props {
  initialProfile: string
  userId: string
}

export default function EditProfileClient({ initialProfile, userId }: Props) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [profile, setProfile] = useState(initialProfile)
  const [draft, setDraft] = useState(initialProfile)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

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

  async function handleLogout() {
    const supabase = createBrowserClient()
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  if (editing) {
    return (
      <div className="bg-gray-50 rounded-2xl p-5 space-y-3">
        <p className="text-xs text-gray-400 uppercase tracking-wide">
          AI Profile <span className="normal-case text-gray-300">— editing</span>
        </p>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={saving}
          rows={5}
          className="w-full bg-transparent text-gray-800 leading-relaxed text-[15px] resize-none outline-none placeholder:text-gray-300 disabled:opacity-60"
          autoFocus
        />
        {error && <p className="text-xs text-red-500">{error}</p>}
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
          <button
            onClick={() => { setDraft(profile); setEditing(false) }}
            disabled={saving}
            className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="bg-gray-50 rounded-2xl p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs text-gray-400 uppercase tracking-wide">AI Profile</p>
          <button
            onClick={() => { setDraft(profile); setEditing(true) }}
            className="text-xs text-gray-400 hover:text-gray-700 transition-colors flex items-center gap-1"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M5.433 13.917l1.262-3.155A4 4 0 017.58 9.42l6.92-6.918a2.121 2.121 0 013 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 01-.65-.65z" />
              <path d="M3.5 5.75c0-.69.56-1.25 1.25-1.25H10A.75.75 0 0010 3H4.75A2.75 2.75 0 002 5.75v9.5A2.75 2.75 0 004.75 18h9.5A2.75 2.75 0 0017 15.25V10a.75.75 0 00-1.5 0v5.25c0 .69-.56 1.25-1.25 1.25h-9.5c-.69 0-1.25-.56-1.25-1.25v-9.5z" />
            </svg>
            Edit
          </button>
        </div>
        <p className="text-gray-800 leading-relaxed text-[15px]">{profile}</p>
      </div>

      {/* Logout — placed here so it renders with the client component */}
      <button
        onClick={handleLogout}
        className="w-full py-3 border border-gray-200 text-gray-500 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors"
      >
        Sign Out
      </button>
    </>
  )
}
