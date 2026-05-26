import Link from "next/link"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/supabase/ssr"
import { createServerClient } from "@/lib/supabase/server"

export const revalidate = 0

export default async function LandingPage() {
  const currentUser = await getCurrentUser()
  if (currentUser) {
    const supabase = createServerClient()
    const { data } = await supabase
      .from("users")
      .select("id")
      .eq("id", currentUser.id)
      .eq("is_confirmed", true)
      .maybeSingle()
    if (data) redirect("/browse")
  }
  return (
    <main
      className="relative min-h-[calc(100dvh-64px)] overflow-hidden flex flex-col items-center justify-center px-6 py-14 text-center native-scroll"
    >
      {/* Subtle glow blobs */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="animate-float-slow absolute top-16 left-0 w-72 h-72 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,190,244,0.22) 0%, transparent 70%)", animationDelay: "0s" }} />
        <div className="animate-float-slow absolute bottom-32 right-0 w-64 h-64 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(52,211,153,0.16) 0%, transparent 70%)", animationDelay: "1.8s" }} />
        <div className="animate-float-slow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,190,244,0.10) 0%, transparent 70%)", animationDelay: "0.9s" }} />
      </div>

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full">

        {/* Badge */}
        <div className="animate-slide-up mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest"
          style={{ animationDelay: "0s", background: "rgba(255,255,255,0.70)", color: "#0899D8", border: "1px solid rgba(59,190,244,0.30)", backdropFilter: "blur(8px)" }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse-ring inline-block" style={{ background: "#3BBEF4" }} />
          AI-Powered Matching
        </div>

        {/* Headline */}
        <h1 className="animate-slide-up text-5xl sm:text-6xl font-bold leading-tight mb-5"
          style={{ animationDelay: "0.06s", color: "#1A1A2E" }}>
          Soulmate<span style={{ background: "linear-gradient(135deg, #3BBEF4, #0899D8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>.ai</span>
        </h1>

        {/* Tagline */}
        <p className="animate-slide-up text-base leading-relaxed mb-10 max-w-xs"
          style={{ animationDelay: "0.16s", color: "#5C6A7A" }}>
          Upload two photos. Let AI reveal your personality and find people who truly get you.
        </p>

        {/* CTAs */}
        <div className="animate-slide-up flex flex-col sm:flex-row gap-3 w-full sm:w-auto" style={{ animationDelay: "0.22s" }}>
          <Link href="/upload"
            className="btn-press flex-1 sm:flex-none px-8 py-3.5 rounded-2xl font-bold text-white text-sm select-none"
            style={{ background: "linear-gradient(135deg, #3BBEF4, #0899D8)", boxShadow: "0 6px 24px rgba(59,190,244,0.40)" }}>
            Get Started →
          </Link>
          <Link href="/browse"
            className="btn-press flex-1 sm:flex-none px-8 py-3.5 rounded-2xl font-semibold text-sm select-none"
            style={{ background: "rgba(255,255,255,0.70)", color: "#5C6A7A", border: "1px solid rgba(0,0,0,0.08)", backdropFilter: "blur(8px)" }}>
            Browse Profiles
          </Link>
        </div>

        {/* Feature chips */}
        <div className="animate-slide-up mt-10 flex flex-wrap justify-center gap-2" style={{ animationDelay: "0.28s" }}>
          {[
            { label: "2 photos only", icon: CameraIcon },
            { label: "GPT-4o powered", icon: SparkleIcon },
            { label: "Group matching", icon: PeopleIcon },
          ].map(({ label, icon: Icon }) => (
            <span key={label} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: "rgba(255,255,255,0.65)", color: "#5C6A7A", border: "1px solid rgba(0,0,0,0.07)", backdropFilter: "blur(6px)" }}>
              <Icon />
              {label}
            </span>
          ))}
        </div>
      </div>
    </main>
  )
}

function CameraIcon() {
  return <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" style={{ color: "#3BBEF4" }}>
    <path fillRule="evenodd" d="M1 8a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 018.07 3h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0016.07 6H17a2 2 0 012 2v7a2 2 0 01-2 2H3a2 2 0 01-2-2V8zm13.5 3a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM10 14a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
  </svg>
}
function SparkleIcon() {
  return <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" style={{ color: "#34D399" }}>
    <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z" clipRule="evenodd" />
  </svg>
}
function PeopleIcon() {
  return <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5" style={{ color: "#3BBEF4" }}>
    <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
  </svg>
}
