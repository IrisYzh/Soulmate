// /upload — the Sphere 3-step intake flow. Used both as the post-signup
// onboarding screen and as the "re-shoot" entry from the Me page.
//
// Steps:
//   1. basics  (name + age + city)
//   2. photos  (face + space)
//   3. analyzing (GPT-4o reads the photos)
//   4. confirm (review the AI-generated profile + tags, then save)
//
// Everything lives on a single page so the user can flip back without losing
// state. We mirror the design's progress dots (3 of 3) — the analyzing step is
// dot 3, and the confirm screen takes over the same step slot.

"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase/client"
import * as Icons from "@/components/sphere/icons"
import LifeClueChips from "@/components/sphere/LifeClueChips"
import { LIFE_CLUES_MIN, LIFE_CLUES_MAX, sanitizeLifeClues } from "@/lib/vibes"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2, SPHERE_HIGHLIGHT,
  SPHERE_PALETTE, SPHERE_SHAPES, TAG_SHAPES, sphereFor, tagLabel,
} from "@/components/sphere/tokens"
import type { GenerateProfileResponse, LifestyleTag } from "@/lib/types"
import { antonymOf } from "@/lib/tagRules"

const MAX_FILE_SIZE = 5 * 1024 * 1024

interface Basics { name: string; age: string; city: string }
interface PhotoState { file: File | null; preview: string | null; error: string | null }
interface AIResult extends GenerateProfileResponse {}

const emptyPhoto: PhotoState = { file: null, preview: null, error: null }

type Step = 0 | 1 | 2 | 3 // basics | photos | analyzing | confirm

export default function UploadPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>(0)
  const [basics, setBasics] = useState<Basics>({ name: "", age: "", city: "" })
  const [face, setFace] = useState<PhotoState>(emptyPhoto)
  const [space, setSpace] = useState<PhotoState>(emptyPhoto)
  const [paths, setPaths] = useState<{ face: string; space: string } | null>(null)
  const [ai, setAi] = useState<AIResult | null>(null)
  const [editedProfile, setEditedProfile] = useState("")
  const [selectedTags, setSelectedTags] = useState<LifestyleTag[]>([])
  const [lifeClues, setLifeClues] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // Prefill basics from the signed-in user (re-shoot case).
  useEffect(() => {
    let cancelled = false
    async function loadExisting() {
      const supabase = createBrowserClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user || cancelled) return
      const { data } = await supabase
        .from("users")
        .select("display_name, city, age")
        .eq("id", user.id)
        .maybeSingle()
      if (cancelled || !data) return
      setBasics((b) => ({
        name: b.name || (data.display_name ?? ""),
        age:  b.age  || (data.age != null ? String(data.age) : ""),
        city: b.city || (data.city ?? ""),
      }))
    }
    loadExisting()
    return () => { cancelled = true }
  }, [])

  // Once we reach the analyzing step, upload photos then call GPT-4o.
  useEffect(() => {
    if (step !== 2) return
    let cancelled = false
    async function run() {
      setError(null)
      try {
        // 1. Get signed PUT urls + upload photos to Supabase Storage
        const urlRes = await fetch("/api/upload", { method: "POST" })
        if (!urlRes.ok) {
          const { error } = await urlRes.json().catch(() => ({}))
          throw new Error(error ?? "Failed to get upload URLs.")
        }
        const { face: fU, space: sU } = await urlRes.json()
        const supabase = createBrowserClient()
        const [fRes, sRes] = await Promise.all([
          supabase.storage.from("face-photos").uploadToSignedUrl(fU.path, fU.token, face.file!, {
            contentType: face.file!.type,
            upsert: true,
          }),
          supabase.storage.from("space-photos").uploadToSignedUrl(sU.path, sU.token, space.file!, {
            contentType: space.file!.type,
            upsert: true,
          }),
        ])
        if (fRes.error) throw new Error(`Face photo upload failed: ${fRes.error.message}`)
        if (sRes.error) throw new Error(`Space photo upload failed: ${sRes.error.message}`)
        if (cancelled) return
        setPaths({ face: fU.path, space: sU.path })

        // 2. Call GPT-4o to read the soul + pick tags
        const genRes = await fetch("/api/generate-profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ facePhotoPath: fU.path, spacePhotoPath: sU.path }),
        })
        const genJson = await genRes.json()
        if (!genRes.ok) throw new Error(genJson.error ?? "Failed to generate profile.")
        if (cancelled) return
        const result = genJson as AIResult
        setAi(result)
        setEditedProfile(result.profile)
        setSelectedTags(result.predefined_tags)
        setLifeClues(sanitizeLifeClues(result.life_clues))
        setStep(3)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "Something went wrong.")
        setStep(1) // back to photos so the user can retry
      }
    }
    run()
    return () => { cancelled = true }
  }, [step, face.file, space.file])

  async function handleSave() {
    if (!ai || !paths) return
    if (selectedTags.length < 3 || selectedTags.length > 6) {
      setError("Pick between 3 and 6 vibes.")
      return
    }
    setBusy(true)
    setError(null)
    const res = await fetch("/api/confirm-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        facePhotoPath: paths.face,
        spacePhotoPath: paths.space,
        aiProfile: editedProfile.trim() || ai.profile,
        lifestyleTags: selectedTags,
        lifeClues,
        displayName: basics.name.trim() || null,
        city: basics.city.trim() || null,
        age: basics.age ? parseInt(basics.age, 10) : null,
      }),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(json.error ?? "Failed to save. Try again.")
      setBusy(false)
      return
    }
    router.push("/me")
    router.refresh()
  }

  // Wrapper shell — bone bg, progress dots, content
  return (
    <main
      style={{
        minHeight: "100dvh",
        background: SPHERE_BG,
        padding: "32px 22px 120px",
      }}
      className="native-scroll"
    >
      <div style={{ maxWidth: 440, margin: "0 auto" }}>
        <StepHeader step={step} />

        {step === 0 && (
          <BasicsStep
            basics={basics}
            setBasics={setBasics}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <PhotosStep
            face={face}
            space={space}
            setFace={setFace}
            setSpace={setSpace}
            onBack={() => setStep(0)}
            onNext={() => setStep(2)}
            error={error}
          />
        )}

        {step === 2 && <AnalyzingStep />}

        {step === 3 && ai && paths && (
          <ConfirmStep
            ai={ai}
            paths={paths}
            facePreview={face.preview}
            spacePreview={space.preview}
            editedProfile={editedProfile}
            setEditedProfile={setEditedProfile}
            selectedTags={selectedTags}
            setSelectedTags={setSelectedTags}
            lifeClues={lifeClues}
            setLifeClues={setLifeClues}
            onSave={handleSave}
            onRetake={() => setStep(1)}
            saving={busy}
            error={error}
          />
        )}
      </div>
    </main>
  )
}

// ── Step header ──────────────────────────────────────────────
function StepHeader({ step }: { step: Step }) {
  const visible: Step = step === 3 ? 2 : step // confirm uses dot 3
  return (
    <div style={{ marginBottom: 18 }}>
      <div
        style={{
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 11, fontWeight: 700,
          letterSpacing: "0.10em",
          color: SPHERE_INK2, textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        step {Math.min(visible, 2) + 1} of 3
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 5,
              borderRadius: 999,
              background: i <= visible ? SPHERE_INK : "rgba(23,20,21,0.12)",
            }}
          />
        ))}
      </div>
    </div>
  )
}

// ── Step 1: basics ───────────────────────────────────────────
function BasicsStep({
  basics, setBasics, onNext,
}: {
  basics: Basics
  setBasics: (b: Basics) => void
  onNext: () => void
}) {
  const ready = basics.name.trim() && basics.age && basics.city.trim()
  return (
    <div>
      <p
        style={{
          margin: "0 0 20px",
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontSize: 22,
          fontWeight: 700,
          lineHeight: 1.2,
          color: SPHERE_INK,
          letterSpacing: "-0.02em",
        }}
      >
        first, the basics.<br />
        <span style={{ fontStyle: "italic", color: SPHERE_HIGHLIGHT }}>tell us who you are.</span>
      </p>

      <SphereField
        label="name"
        value={basics.name}
        onChange={(v) => setBasics({ ...basics, name: v })}
        placeholder="Wren"
      />
      <SphereField
        label="age"
        value={basics.age}
        onChange={(v) => setBasics({ ...basics, age: v.replace(/\D/g, "") })}
        placeholder="28"
        inputMode="numeric"
      />
      <SphereField
        label="location"
        value={basics.city}
        onChange={(v) => setBasics({ ...basics, city: v })}
        placeholder="Seattle"
      />

      <PrimaryButton
        onClick={onNext}
        disabled={!ready}
        label="next · photos"
        icon={<Icons.Arrow style={{ width: 14, height: 14 }} />}
      />
    </div>
  )
}

// ── Step 2: photos ───────────────────────────────────────────
function PhotosStep({
  face, space, setFace, setSpace, onBack, onNext, error,
}: {
  face: PhotoState
  space: PhotoState
  setFace: (p: PhotoState) => void
  setSpace: (p: PhotoState) => void
  onBack: () => void
  onNext: () => void
  error: string | null
}) {
  const ready = !!face.file && !!space.file
  return (
    <div>
      <p
        style={{
          margin: "0 0 20px",
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontSize: 22,
          fontWeight: 700,
          lineHeight: 1.2,
          color: SPHERE_INK,
          letterSpacing: "-0.02em",
        }}
      >
        one of you, one of your world.<br />
        <span style={{ fontStyle: "italic", color: SPHERE_HIGHLIGHT }}>let the AI read your vibe.</span>
      </p>

      <div style={{ display: "flex", gap: 14, marginBottom: 8 }}>
        <PhotoSlot
          label="you"
          hint="in your element"
          chips={["cooking", "climbing", "sketching"]}
          color="pink"
          seed={1}
          state={face}
          setState={setFace}
        />
        <PhotoSlot
          label="your world"
          hint="a place that feels like home"
          chips={["bedroom", "a café", "a trail"]}
          color="kiwi"
          seed={2}
          state={space}
          setState={setSpace}
        />
      </div>

      <div style={{ marginBottom: 16 }} />

      {error && (
        <p style={{ fontSize: 12, color: "#C2362A", fontFamily: "var(--font-inter), sans-serif", margin: "0 0 12px 4px" }}>
          {error}
        </p>
      )}

      <PrimaryButton
        onClick={onNext}
        disabled={!ready}
        label="generate soul profile"
        icon={<Icons.Spark style={{ width: 14, height: 14 }} />}
      />

      <div style={{ marginTop: 10, display: "flex", justifyContent: "center" }}>
        <button
          onClick={onBack}
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600, fontSize: 12,
            color: SPHERE_INK2,
            background: "transparent", border: "none",
            cursor: "pointer", padding: "8px 14px",
            letterSpacing: "-0.005em",
          }}
        >
          ← back to basics
        </button>
      </div>
    </div>
  )
}

// ── Step 3: analyzing ────────────────────────────────────────
function AnalyzingStep() {
  return (
    <div
      style={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: 14, padding: "80px 0",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 96, height: 96,
          borderRadius: "44% 56% 52% 48% / 50% 46% 54% 50%",
          background: SPHERE_HIGHLIGHT,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "#F4EBDE",
        }}
      >
        <Icons.Spark style={{ width: 40, height: 40 }} />
      </div>
      <div
        style={{
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontWeight: 800,
          fontStyle: "italic",
          fontSize: 26,
          color: SPHERE_INK,
          letterSpacing: "-0.03em",
        }}
      >
        reading your soul…
      </div>
      <BouncingDots />
      <AnalyzingSteps />
      <div
        style={{
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 12,
          fontWeight: 600,
          color: SPHERE_INK2,
          letterSpacing: "0.04em",
          marginTop: 4,
        }}
      >
        ~28 sec · powered by gpt-4o vision
      </div>
    </div>
  )
}

// The two things the AI does while "reading your soul". Both happen in one
// GPT-4o call, so the tick on the first line is on a timer: it shows what is
// being worked out, not a real progress signal.
function AnalyzingSteps() {
  const [done, setDone] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setDone(1), 2500)
    return () => clearTimeout(t)
  }, [])
  const steps = [
    "finding your vibes",
    `writing ${LIFE_CLUES_MIN} to ${LIFE_CLUES_MAX} life clues only you have`,
  ]
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-start", textAlign: "left" }}>
      {steps.map((label, i) => {
        const state = i < done ? "done" : i === done ? "now" : "next"
        return (
          <div
            key={label}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 13, fontWeight: 600,
              color: state === "next" ? SPHERE_INK2 : SPHERE_INK,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 16, height: 16, borderRadius: "50%",
                border: `1.5px solid ${SPHERE_INK}`,
                background: state === "done" ? SPHERE_INK : "transparent",
                color: SPHERE_CREAM,
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, lineHeight: 1, flexShrink: 0,
              }}
            >
              {state === "done" ? "✓" : ""}
            </span>
            {label}
          </div>
        )
      })}
    </div>
  )
}

// ── Step 4: confirm ──────────────────────────────────────────
function ConfirmStep({
  ai, paths, facePreview, spacePreview, editedProfile, setEditedProfile,
  selectedTags, setSelectedTags, lifeClues, setLifeClues, onSave, onRetake, saving, error,
}: {
  ai: AIResult
  paths: { face: string; space: string }
  facePreview: string | null
  spacePreview: string | null
  editedProfile: string
  setEditedProfile: (v: string) => void
  selectedTags: LifestyleTag[]
  setSelectedTags: (t: LifestyleTag[]) => void
  lifeClues: string[]
  setLifeClues: (c: string[]) => void
  onSave: () => void
  onRetake: () => void
  saving: boolean
  error: string | null
}) {
  // Render the locally-selected file previews. Signed Supabase URLs are no
  // longer returned in the API response (see BUG-03 fix), so we rely on the
  // URL.createObjectURL preview captured at upload time.
  const faceSrc = facePreview ?? ""
  const spaceSrc = spacePreview ?? ""

  function toggleTag(t: LifestyleTag) {
    if (selectedTags.includes(t)) {
      if (selectedTags.length <= 3) return
      setSelectedTags(selectedTags.filter((x) => x !== t))
    } else {
      // Adding: silently drop the antonym (if any) to keep things consistent.
      const opp = antonymOf(t)
      const cleaned = opp ? selectedTags.filter((x) => x !== opp) : selectedTags
      if (cleaned.length >= 6) return
      setSelectedTags([...cleaned, t])
    }
  }

  return (
    <div>
      <p
        style={{
          margin: "0 0 18px",
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontSize: 22,
          fontWeight: 700,
          lineHeight: 1.2,
          color: SPHERE_INK,
          letterSpacing: "-0.02em",
        }}
      >
        this is your soul.<br />
        <span style={{ fontStyle: "italic", color: SPHERE_HIGHLIGHT }}>tweak anything that&rsquo;s not quite right.</span>
      </p>

      <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
        <SpherePhotoTile src={faceSrc} label="you" color="pink" seed={1} />
        <SpherePhotoTile src={spaceSrc} label="your world" color="kiwi" seed={2} />
      </div>

      {/* Editable soul */}
      <SectionLabel>your soul</SectionLabel>
      <div
        style={{
          background: SPHERE_CREAM,
          borderRadius: 20,
          padding: "16px 18px 18px",
          marginBottom: 16,
        }}
      >
        <textarea
          value={editedProfile}
          onChange={(e) => setEditedProfile(e.target.value)}
          rows={5}
          style={{
            width: "100%",
            background: "transparent",
            border: "none",
            outline: "none",
            color: SPHERE_INK,
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontSize: 16,
            fontWeight: 500,
            lineHeight: 1.4,
            letterSpacing: "-0.01em",
            padding: 0,
            resize: "vertical",
          }}
        />
      </div>

      {/* Tag picker */}
      <SectionLabel>your vibes · {selectedTags.length} of 6</SectionLabel>
      <p
        style={{
          margin: "-4px 4px 10px",
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 12,
          color: SPHERE_INK2,
        }}
      >
        tap to add or remove. keep between 3 and 6.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
        {ALL_TAGS.map((tg) => {
          const c = sphereFor(tg)
          const on = selectedTags.includes(tg)
          return (
            <button
              key={tg}
              onClick={() => toggleTag(tg)}
              className="btn-press"
              style={{
                fontFamily: "var(--font-inter), sans-serif",
                fontWeight: 600,
                fontSize: 13,
                color: on ? c.ink : SPHERE_INK2,
                background: on ? c.bg : "transparent",
                padding: "7px 14px",
                borderRadius: 999,
                border: on ? "none" : `1.5px solid rgba(23,20,21,0.25)`,
                cursor: "pointer",
              }}
            >
              {tagLabel(tg)}
            </button>
          )
        })}
      </div>

      {/* Life clues — AI-written, display-only. Remove or write your own. */}
      <SectionLabel>your life clues</SectionLabel>
      <p
        style={{
          margin: "-4px 4px 10px",
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 12,
          color: SPHERE_INK2,
        }}
      >
        little details only you have. remove any, or write your own.
      </p>
      <div
        style={{
          background: SPHERE_CREAM,
          borderRadius: 20,
          padding: "14px 16px",
          marginBottom: 18,
        }}
      >
        <LifeClueChips
          clues={lifeClues}
          editing
          onChange={setLifeClues}
          disabled={saving}
        />
      </div>

      {error && (
        <p style={{ fontSize: 12, color: "#C2362A", fontFamily: "var(--font-inter), sans-serif", margin: "0 0 12px 4px" }}>
          {error}
        </p>
      )}

      <PrimaryButton
        onClick={onSave}
        disabled={saving || selectedTags.length < 3}
        label={saving ? "saving…" : "save my soul"}
        icon={!saving ? <Icons.Arrow style={{ width: 14, height: 14 }} /> : undefined}
      />

      <div style={{ marginTop: 10, display: "flex", justifyContent: "center" }}>
        <button
          onClick={onRetake}
          disabled={saving}
          style={{
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600, fontSize: 12,
            color: SPHERE_INK2,
            background: "transparent", border: "none",
            cursor: saving ? "not-allowed" : "pointer",
            padding: "8px 14px",
            letterSpacing: "-0.005em",
            opacity: saving ? 0.5 : 1,
          }}
        >
          ← retake photos
        </button>
      </div>
    </div>
  )
}

const ALL_TAGS: LifestyleTag[] = [
  "artistic", "foodie", "music-lover", "gamer", "anime",
  "bookworm", "crafting", "coffee-lover", "traveler", "outdoorsy",
  "fitness", "homebody", "vegetarian",
  "pet-parent", "lgbtq+",
]

// ── Reusable bits ────────────────────────────────────────────
function SphereField({
  label, value, onChange, placeholder, inputMode,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  inputMode?: "numeric" | "text"
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div
        style={{
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: "0.10em",
          color: SPHERE_INK2,
          textTransform: "uppercase",
          marginBottom: 6,
          paddingLeft: 4,
        }}
      >
        {label}
      </div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        style={{
          width: "100%",
          padding: "14px 18px",
          borderRadius: 16,
          background: SPHERE_CREAM,
          border: `1.5px solid ${SPHERE_INK}`,
          outline: "none",
          color: SPHERE_INK,
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontStyle: "italic",
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          boxSizing: "border-box",
        }}
      />
    </div>
  )
}

// Wraps SphereUploadDrop with a hint line + example chips below the upload
// blob, so the user understands what kind of photo to pick (especially helpful
// now that "you" can be any photo, not just a headshot).
function PhotoSlot({
  label, hint, chips, color, seed, state, setState,
}: {
  label: string
  hint: string
  chips: string[]
  color: string
  seed: number
  state: PhotoState
  setState: (p: PhotoState) => void
}) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
      <SphereUploadDrop
        label={label}
        color={color}
        seed={seed}
        state={state}
        setState={setState}
      />
      <div style={{ textAlign: "center", paddingTop: 8 }}>
        {state.error ? (
          // Error message replaces the hint/chips so it has room to wrap
          // (e.g. "Photo is 8.2 MB — must be under 5 MB. ...").
          <div
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 11.5,
              fontWeight: 600,
              lineHeight: 1.4,
              color: "#C2362A",
              padding: "0 4px",
            }}
          >
            {state.error}
          </div>
        ) : (
          <>
            <div
              style={{
                fontFamily: "var(--font-fraunces), Georgia, serif",
                fontStyle: "italic",
                fontWeight: 500,
                fontSize: 12.5,
                color: SPHERE_INK2,
                marginBottom: 6,
                letterSpacing: "-0.005em",
              }}
            >
              {hint}
            </div>
            <div
              style={{
                display: "flex", flexWrap: "wrap",
                justifyContent: "center",
                gap: 4,
              }}
            >
              {chips.map((c) => (
                <span
                  key={c}
                  style={{
                    fontFamily: "var(--font-inter), sans-serif",
                    fontSize: 10.5,
                    fontWeight: 500,
                    color: SPHERE_INK2,
                    background: SPHERE_CREAM,
                    padding: "2px 8px",
                    borderRadius: 999,
                    whiteSpace: "nowrap",
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function SphereUploadDrop({
  label, color, seed, state, setState,
}: {
  label: string
  color: string
  seed: number
  state: PhotoState
  setState: (p: PhotoState) => void
}) {
  const c = SPHERE_PALETTE[color] ?? SPHERE_PALETTE.kiwi
  const inputRef = useRef<HTMLInputElement>(null)

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (!file.type.startsWith("image/")) {
      setState({ file: null, preview: null, error: "Please pick an image." })
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      const limitMb = Math.round(MAX_FILE_SIZE / (1024 * 1024))
      const actualMb = (file.size / (1024 * 1024)).toFixed(1)
      setState({
        file: null,
        preview: null,
        error: `Photo is ${actualMb} MB — must be under ${limitMb} MB. Try compressing or picking a smaller file.`,
      })
      return
    }
    setState({ file, preview: URL.createObjectURL(file), error: null })
  }

  const filled = !!state.preview
  return (
    <button
      onClick={() => inputRef.current?.click()}
      style={{
        flex: 1,
        aspectRatio: "1 / 1.15",
        borderRadius: SPHERE_SHAPES[seed % SPHERE_SHAPES.length],
        background: filled ? c.bg : "transparent",
        border: filled ? "none" : `2px dashed ${SPHERE_INK}`,
        cursor: "pointer",
        padding: 0,
        overflow: "hidden",
        position: "relative",
        transition: "all 0.25s",
      }}
    >
      {filled ? (
        <Image
          src={state.preview!}
          alt={label}
          fill
          sizes="50vw"
          className="object-cover"
          style={{ objectPosition: "center 25%" }}
          draggable={false}
        />
      ) : (
        <div
          style={{
            width: "100%", height: "100%",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            color: SPHERE_INK,
            gap: 6,
          }}
        >
          <Icons.Plus style={{ width: 22, height: 22 }} />
          <div
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {label}
          </div>
        </div>
      )}
      {filled && (
        <div
          style={{
            position: "absolute", bottom: 10, left: "50%",
            transform: "translateX(-50%) rotate(-3deg)",
            background: SPHERE_CREAM,
            color: SPHERE_INK,
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 12,
            padding: "2px 10px",
            borderRadius: 999,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" hidden onChange={onFile} />
      {/* Error is rendered by the parent PhotoSlot (replacing hint+chips) so
          longer messages have room to wrap without overflowing the blob. */}
    </button>
  )
}

function SpherePhotoTile({
  src, label, color, seed,
}: {
  src: string
  label: string
  color: string
  seed: number
}) {
  const c = SPHERE_PALETTE[color] ?? SPHERE_PALETTE.kiwi
  return (
    <div style={{ flex: 1, aspectRatio: "1 / 1.15", position: "relative" }}>
      <div
        style={{
          width: "100%", height: "100%",
          borderRadius: SPHERE_SHAPES[seed % SPHERE_SHAPES.length],
          background: c.bg,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {src ? (
          <Image
            src={src}
            alt={label}
            fill
            sizes="50vw"
            className="object-cover"
            style={{ objectPosition: "center 25%" }}
            draggable={false}
          />
        ) : null}
      </div>
      <div
        style={{
          position: "absolute", bottom: -6, left: "50%",
          transform: "translateX(-50%) rotate(-3deg)",
          background: SPHERE_CREAM,
          color: SPHERE_INK,
          fontFamily: "var(--font-fraunces), Georgia, serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 13,
          padding: "3px 12px",
          borderRadius: 999,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
    </div>
  )
}

function PrimaryButton({
  onClick, disabled, label, icon,
}: {
  onClick: () => void
  disabled?: boolean
  label: string
  icon?: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="btn-press"
      style={{
        width: "100%",
        height: 52,
        borderRadius: 999,
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        background: disabled ? "#D8CFC4" : SPHERE_INK,
        color: disabled ? "#8A7F76" : SPHERE_CREAM,
        fontFamily: "var(--font-inter), sans-serif",
        fontWeight: 600,
        fontSize: 15,
        letterSpacing: "-0.005em",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        marginTop: 4,
      }}
    >
      {label}
      {icon}
    </button>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-inter), sans-serif",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2,
        textTransform: "uppercase",
        margin: "0 0 10px 4px",
      }}
    >
      {children}
    </div>
  )
}

function BouncingDots() {
  return (
    <>
      <style>{`
        @keyframes bounce-dot { 0%,80%,100% { transform: scale(0.5); opacity: 0.5; } 40% { transform: scale(1); opacity: 1; } }
      `}</style>
      <span style={{ display: "inline-flex", gap: 4 }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 6, height: 6, borderRadius: "50%",
              background: SPHERE_INK,
              animation: `bounce-dot 1.2s ${i * 0.15}s infinite ease-in-out`,
            }}
          />
        ))}
      </span>
    </>
  )
}
