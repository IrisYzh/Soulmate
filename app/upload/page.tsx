"use client"

// Issue #2: Set Up Two-Photo Upload Flow with Supabase Storage
// Two-step flow: select face photo → select space photo → upload both → redirect to /profile

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { createBrowserClient } from "@/lib/supabase/client"

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

function validateFile(file: File): string | null {
  if (!file.type.startsWith("image/")) return "Please select an image file."
  if (file.size > MAX_FILE_SIZE) return "File must be under 5 MB."
  return null
}

interface PhotoState {
  file: File | null
  preview: string | null
  error: string | null
}

const emptyPhoto: PhotoState = { file: null, preview: null, error: null }

export default function UploadPage() {
  const router = useRouter()
  const faceInputRef = useRef<HTMLInputElement>(null)
  const spaceInputRef = useRef<HTMLInputElement>(null)

  const [face, setFace] = useState<PhotoState>(emptyPhoto)
  const [space, setSpace] = useState<PhotoState>(emptyPhoto)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  function handleFileSelect(
    e: React.ChangeEvent<HTMLInputElement>,
    type: "face" | "space"
  ) {
    const file = e.target.files?.[0]
    // Reset value so the same file can be re-selected after clearing
    e.target.value = ""
    if (!file) return

    const error = validateFile(file)
    const preview = error ? null : URL.createObjectURL(file)
    const setter = type === "face" ? setFace : setSpace
    setter({ file: error ? null : file, preview, error })
  }

  async function handleUpload() {
    if (!face.file || !space.file || uploading) return

    setUploading(true)
    setUploadError(null)

    try {
      // Step 1: Get pre-signed upload tokens from our API (service role key stays server-side)
      const res = await fetch("/api/upload", { method: "POST" })
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({}))
        throw new Error(error ?? "Failed to get upload URLs.")
      }
      const { face: faceUpload, space: spaceUpload } = await res.json()

      // Step 2: Upload both photos directly to Supabase Storage using signed tokens
      const supabase = createBrowserClient()
      const [faceResult, spaceResult] = await Promise.all([
        supabase.storage
          .from("face-photos")
          .uploadToSignedUrl(faceUpload.path, faceUpload.token, face.file!, {
            contentType: face.file!.type,
            upsert: true,
          }),
        supabase.storage
          .from("space-photos")
          .uploadToSignedUrl(spaceUpload.path, spaceUpload.token, space.file!, {
            contentType: space.file!.type,
            upsert: true,
          }),
      ])

      if (faceResult.error) throw new Error(`Face photo upload failed: ${faceResult.error.message}`)
      if (spaceResult.error) throw new Error(`Space photo upload failed: ${spaceResult.error.message}`)

      // Step 3: Navigate to profile generation with the storage paths
      const params = new URLSearchParams({
        facePhotoPath: faceUpload.path,
        spacePhotoPath: spaceUpload.path,
      })
      router.push(`/profile?${params.toString()}`)
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Upload failed. Please try again."
      )
      setUploading(false)
    }
  }

  const canUpload = !!face.file && !!space.file && !uploading

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        {/* Header */}
        <a href="/" className="text-sm text-gray-400 hover:text-gray-600 mb-8 inline-block">
          ← Back
        </a>
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Upload Your Photos</h1>
        <p className="text-gray-500 text-sm mb-8">
          A face photo and a photo of your living space — we use both to understand your personality.
        </p>

        <div className="space-y-5">
          {/* Face Photo Picker */}
          <PhotoPicker
            label="Face Photo"
            hint="A clear photo of your face"
            state={face}
            inputRef={faceInputRef}
            onSelect={(e) => handleFileSelect(e, "face")}
            onClear={() => setFace(emptyPhoto)}
            disabled={uploading}
          />

          {/* Space Photo Picker */}
          <PhotoPicker
            label="Space Photo"
            hint="Your bedroom, living room, or desk setup"
            state={space}
            inputRef={spaceInputRef}
            onSelect={(e) => handleFileSelect(e, "space")}
            onClear={() => setSpace(emptyPhoto)}
            disabled={uploading}
          />

          {/* Upload error */}
          {uploadError && (
            <p className="text-red-500 text-sm rounded-lg bg-red-50 px-4 py-3">
              {uploadError}
            </p>
          )}

          {/* Upload button */}
          <button
            onClick={handleUpload}
            disabled={!canUpload}
            className={`w-full py-3 rounded-xl font-medium text-sm transition-colors ${
              canUpload
                ? "bg-gray-900 text-white hover:bg-gray-700"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <Spinner /> Uploading…
              </span>
            ) : (
              "Generate My Profile →"
            )}
          </button>
        </div>
      </div>
    </main>
  )
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface PhotoPickerProps {
  label: string
  hint: string
  state: PhotoState
  inputRef: React.RefObject<HTMLInputElement | null>
  onSelect: (e: React.ChangeEvent<HTMLInputElement>) => void
  onClear: () => void
  disabled: boolean
}

function PhotoPicker({
  label,
  hint,
  state,
  inputRef,
  onSelect,
  onClear,
  disabled,
}: PhotoPickerProps) {
  return (
    <div>
      <p className="text-sm font-medium text-gray-800 mb-1">{label}</p>
      <p className="text-xs text-gray-400 mb-2">{hint}</p>

      {/* Drop zone / preview */}
      <div
        onClick={() => !disabled && inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl h-52 overflow-hidden transition-colors ${
          disabled
            ? "cursor-not-allowed opacity-60"
            : state.preview
            ? "border-gray-300 cursor-pointer"
            : "border-gray-200 hover:border-gray-400 cursor-pointer"
        }`}
      >
        {state.preview ? (
          <Image
            src={state.preview}
            alt={`${label} preview`}
            fill
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
            <UploadIcon />
            <span className="text-xs text-gray-400">Click to choose a photo</span>
            <span className="text-xs text-gray-300">JPG, PNG, WEBP · max 5 MB</span>
          </div>
        )}
      </div>

      {/* Controls row */}
      {state.preview && !disabled && (
        <button
          onClick={onClear}
          className="mt-1.5 text-xs text-gray-400 hover:text-gray-600"
        >
          Remove photo
        </button>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onSelect}
        disabled={disabled}
      />

      {/* Validation error */}
      {state.error && (
        <p className="mt-1 text-xs text-red-500">{state.error}</p>
      )}
    </div>
  )
}

function UploadIcon() {
  return (
    <svg
      className="w-6 h-6 text-gray-300"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
      />
    </svg>
  )
}

function Spinner() {
  return (
    <svg
      className="w-4 h-4 animate-spin"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  )
}
