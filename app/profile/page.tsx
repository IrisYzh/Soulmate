import { redirect } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { createServerClient } from "@/lib/supabase/server"
import { signedPhotoUrl } from "@/lib/storage"
import ConfirmProfileClient from "./ConfirmProfileClient"
import type { UserProfile } from "@/lib/types"

interface SearchParams {
  facePhotoPath?: string
  spacePhotoPath?: string
  id?: string
}

function getDisplayName(user: UserProfile): string {
  if (user.display_name) return user.display_name
  if (user.face_photo_url.startsWith("demo/")) {
    const match = user.face_photo_url.match(/^demo\/([^-]+)-face/)
    if (match) return match[1].charAt(0).toUpperCase() + match[1].slice(1)
  }
  return `User ${user.id.slice(0, 6)}`
}

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  artistic:      { bg: "rgba(59,190,244,0.12)",  text: "#0899D8" },
  intellectual:  { bg: "rgba(139,92,246,0.12)",  text: "#7C3AED" },
  minimalist:    { bg: "rgba(52,211,153,0.12)",   text: "#059669" },
  outdoorsy:     { bg: "rgba(52,211,153,0.12)",   text: "#059669" },
  adventurous:   { bg: "rgba(251,191,36,0.12)",   text: "#B45309" },
  fitness:       { bg: "rgba(239,68,68,0.10)",    text: "#DC2626" },
  cozy:          { bg: "rgba(251,146,60,0.12)",   text: "#C2410C" },
  homebody:      { bg: "rgba(52,211,153,0.12)",   text: "#059669" },
  social:        { bg: "rgba(59,190,244,0.12)",   text: "#0284C7" },
  foodie:        { bg: "rgba(239,68,68,0.10)",    text: "#DC2626" },
  traveler:      { bg: "rgba(59,190,244,0.12)",   text: "#0F766E" },
  "early-bird":  { bg: "rgba(251,191,36,0.10)",   text: "#92400E" },
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const { facePhotoPath, spacePhotoPath, id } = await searchParams

  // ── Confirmation mode ─────────────────────────────────────
  if (facePhotoPath && spacePhotoPath) {
    // Generate signed URLs server-side and pass as props — they no longer
    // ride along in the /api/generate-profile JSON response (BUG-03).
    const supabase = createServerClient()
    const [facePhotoUrlOrNull, spacePhotoUrlOrNull] = await Promise.all([
      signedPhotoUrl(supabase, "face-photos", facePhotoPath, 3600, "profile confirm — face"),
      signedPhotoUrl(supabase, "space-photos", spacePhotoPath, 3600, "profile confirm — space"),
    ])
    const facePhotoUrl = facePhotoUrlOrNull ?? ""
    const spacePhotoUrl = spacePhotoUrlOrNull ?? ""

    return (
      <main className="min-h-screen px-5 py-12 native-scroll">
        <div className="w-full max-w-md mx-auto">
          <a href="/upload" className="inline-flex items-center gap-1 text-sm font-semibold mb-8 transition-opacity hover:opacity-70"
            style={{ color: "#0899D8" }}>
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
            </svg>
            Back
          </a>
          <h1 className="text-3xl font-bold mb-1" style={{ color: "#1A1A2E" }}>Your AI Profile</h1>
          <p className="text-sm mb-8" style={{ color: "#9EAAB8" }}>
            Here&apos;s what we see. Confirm to save and find your group.
          </p>
          <ConfirmProfileClient
            facePhotoPath={facePhotoPath}
            spacePhotoPath={spacePhotoPath}
            facePhotoUrl={facePhotoUrl}
            spacePhotoUrl={spacePhotoUrl}
          />
        </div>
      </main>
    )
  }

  // ── View mode ─────────────────────────────────────────────
  if (id) {
    const supabase = createServerClient()

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .eq("is_confirmed", true)
      .single<UserProfile>()

    if (error || !user) redirect("/browse")

    const facePhotoUrl = await signedPhotoUrl(
      supabase,
      "face-photos",
      user.face_photo_url,
      3600,
      `profile view — user ${id}`
    )
    const displayName = getDisplayName(user)

    return (
      <main className="native-scroll" style={{ paddingBottom: "136px" }}>

        {/* ── Card 1: Hero photo ───────────────────────── */}
        <div style={{ position: "relative", width: "100%", aspectRatio: "3/4", maxHeight: "70vh", overflow: "hidden", background: "#EDF8FF" }}>
          {facePhotoUrl ? (
            <Image src={facePhotoUrl} alt={`${displayName}`} fill className="object-cover" priority />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: "#EDF8FF" }}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-20 h-20" style={{ color: "#C8E8F5" }}>
                <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
              </svg>
            </div>
          )}

          {/* Back button */}
          <Link href="/browse"
            style={{
              position: "absolute", top: "16px", left: "16px", zIndex: 10,
              width: "36px", height: "36px", borderRadius: "18px",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(255,255,255,0.80)", backdropFilter: "blur(10px)",
              border: "1px solid rgba(0,0,0,0.08)",
            }}>
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4" style={{ color: "#1A1A2E" }}>
              <path fillRule="evenodd" d="M17 10a.75.75 0 01-.75.75H5.612l4.158 3.96a.75.75 0 11-1.04 1.08l-5.5-5.25a.75.75 0 010-1.08l5.5-5.25a.75.75 0 111.04 1.08L5.612 9.25H16.25A.75.75 0 0117 10z" clipRule="evenodd" />
            </svg>
          </Link>

          {/* Bottom overlay: name */}
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, transparent 55%, rgba(255,255,255,0.96) 100%)"
          }} />
          <div style={{ position: "absolute", bottom: "20px", left: "20px", right: "20px" }}>
            <h1 style={{ fontSize: "32px", fontWeight: 700, color: "#1A1A2E", fontFamily: "var(--font-fredoka)", letterSpacing: "-0.01em" }}>
              {displayName}
            </h1>
            <p style={{ fontSize: "13px", color: "#9EAAB8", marginTop: "4px" }}>Soulmate AI profile</p>
          </div>
        </div>

        {/* ── Card 2: AI Deep Dive ─────────────────────── */}
        <div style={{ margin: "10px 14px 0", borderRadius: "20px", overflow: "hidden",
          background: "#FFFFFF",
          boxShadow: "0 4px 20px rgba(14,116,180,0.09), 0 1px 4px rgba(0,0,0,0.04)",
          border: "1px solid rgba(0,0,0,0.06)" }}>
          <div style={{ padding: "16px 20px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "12px" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34D399", display: "inline-block" }} />
              <span style={{ fontSize: "10px", fontWeight: 800, letterSpacing: "0.09em", color: "#34D399", textTransform: "uppercase" }}>
                AI Deep Dive
              </span>
            </div>
            <p style={{ fontSize: "16px", lineHeight: "1.7", color: "#1A1A2E", fontWeight: 500 }}>
              {user.ai_profile}
            </p>
          </div>
        </div>

        {/* ── Card 3: Vibe tags ────────────────────────── */}
        <div style={{ margin: "10px 14px 0", borderRadius: "20px", padding: "16px 20px",
          background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)",
          boxShadow: "0 4px 20px rgba(14,116,180,0.08)" }}>
          <p style={{ fontSize: "10px", fontWeight: 800, letterSpacing: "0.09em", color: "#9EAAB8", textTransform: "uppercase", marginBottom: "12px" }}>
            Lifestyle Vibe
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {user.lifestyle_tags.map(tag => {
              const s = TAG_COLORS[tag] ?? { bg: "rgba(59,190,244,0.12)", text: "#0899D8" }
              return (
                <span key={tag} style={{
                  padding: "5px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: 600,
                  background: s.bg, color: s.text, textTransform: "capitalize",
                }}>
                  {tag}
                </span>
              )
            })}
          </div>
        </div>

        {/* ── Sticky bottom bar ─────────────────────────── */}
        <div style={{
          position: "fixed", bottom: "64px", left: 0, right: 0, zIndex: 40,
          padding: "12px 16px",
          background: "rgba(255,255,255,0.88)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(0,0,0,0.07)",
          display: "flex", gap: "12px",
        }}>
          {/* Skip */}
          <Link href="/browse"
            className="btn-press select-none"
            style={{
              width: "52px", height: "52px", borderRadius: "26px", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(0,0,0,0.04)", border: "1px solid rgba(0,0,0,0.09)",
              color: "#9EAAB8", fontSize: "18px", textDecoration: "none",
            }}>
            ✕
          </Link>

          {/* Connect */}
          <Link href="/group"
            className="btn-press select-none"
            style={{
              flex: 1, height: "52px", borderRadius: "26px",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "var(--font-fredoka)",
              fontSize: "17px", fontWeight: 700, color: "#FFFFFF",
              background: "linear-gradient(135deg, #3BBEF4, #0899D8)",
              boxShadow: "0 6px 20px rgba(59,190,244,0.40)",
              textDecoration: "none", gap: "6px",
            }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#FFFFFF", opacity: 0.8, display: "inline-block" }} />
            Connect
          </Link>
        </div>

      </main>
    )
  }

  redirect("/browse")
}
