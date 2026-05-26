"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2, SPHERE_HIGHLIGHT,
} from "@/components/sphere/tokens"

export default function SignupPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (!username.trim()) { setError("Pick a username."); return }
    if (password !== confirm) { setError("Passwords don't match."); return }
    if (password.length < 6) { setError("Password needs at least 6 characters."); return }

    setLoading(true)
    setError(null)

    const supabase = createBrowserClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username: username.trim() },
        emailRedirectTo: `${window.location.origin}/upload`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // If email confirmation isn't required → straight into the onboarding flow.
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      router.push("/upload")
      router.refresh()
    } else {
      setEmailSent(true)
      setLoading(false)
    }
  }

  if (emailSent) {
    return (
      <Shell>
        <Eyebrow>almost there</Eyebrow>
        <Headline accent="check your inbox.">we just sent you a link.</Headline>
        <p
          style={{
            margin: "0 0 24px",
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 14,
            lineHeight: 1.5,
            color: SPHERE_INK2,
          }}
        >
          Open the email at <strong style={{ color: SPHERE_INK }}>{email}</strong> and click the link.
          It&rsquo;ll bring you back here to finish your profile.
        </p>
        <Link
          href="/login"
          className="btn-press"
          style={{
            display: "inline-block",
            padding: "10px 18px",
            borderRadius: 999,
            border: `1.5px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600,
            fontSize: 13.5,
            textDecoration: "none",
          }}
        >
          back to sign in
        </Link>
      </Shell>
    )
  }

  return (
    <Shell>
      <Eyebrow>welcome</Eyebrow>
      <Headline accent="find your circle.">two photos.<br />one soul.</Headline>

      <form onSubmit={handleSignup}>
        <SphereField
          label="username"
          value={username}
          onChange={setUsername}
          placeholder="wren"
        />
        <SphereField
          label="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          type="email"
        />
        <SphereField
          label="password"
          value={password}
          onChange={setPassword}
          placeholder="at least 6 characters"
          type="password"
        />
        <SphereField
          label="confirm password"
          value={confirm}
          onChange={setConfirm}
          placeholder="••••••••"
          type="password"
        />

        {error && (
          <p
            style={{
              margin: "0 0 12px 4px",
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 12,
              fontWeight: 600,
              color: "#C2362A",
            }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-press"
          style={{
            width: "100%",
            height: 52,
            borderRadius: 999,
            border: "none",
            cursor: loading ? "not-allowed" : "pointer",
            background: loading ? "#D8CFC4" : SPHERE_INK,
            color: loading ? "#8A7F76" : SPHERE_CREAM,
            fontFamily: "var(--font-inter), sans-serif",
            fontWeight: 600,
            fontSize: 15,
            letterSpacing: "-0.005em",
            marginTop: 4,
          }}
        >
          {loading ? "creating account…" : "create account"}
        </button>
      </form>

      <p
        style={{
          marginTop: 22,
          textAlign: "center",
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 13,
          color: SPHERE_INK2,
        }}
      >
        already have one?{" "}
        <Link
          href="/login"
          style={{
            color: SPHERE_HIGHLIGHT,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          sign in
        </Link>
      </p>
    </Shell>
  )
}

// ── Shared sphere shell + primitives ─────────────────────────
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main
      style={{
        minHeight: "100dvh",
        background: SPHERE_BG,
        padding: "40px 22px 120px",
        display: "flex",
        flexDirection: "column",
      }}
      className="native-scroll"
    >
      <div style={{ maxWidth: 420, margin: "0 auto", width: "100%" }}>
        <div
          style={{
            fontFamily: "var(--font-fraunces), Georgia, serif",
            fontWeight: 700,
            fontStyle: "italic",
            fontSize: 26,
            letterSpacing: "-0.025em",
            color: SPHERE_INK,
            marginBottom: 26,
          }}
        >
          soulmate
          <span
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              fontStyle: "normal",
              fontWeight: 800,
              fontSize: 10,
              letterSpacing: "0.14em",
              color: "#fff",
              textTransform: "uppercase",
              padding: "2px 6px",
              borderRadius: 5,
              background: SPHERE_HIGHLIGHT,
              marginLeft: 6,
              verticalAlign: "middle",
            }}
          >
            ai
          </span>
        </div>
        {children}
      </div>
    </main>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: "var(--font-inter), sans-serif",
        fontSize: 11, fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2,
        textTransform: "uppercase",
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  )
}

function Headline({ children, accent }: { children: React.ReactNode; accent?: string }) {
  return (
    <h1
      style={{
        margin: "0 0 22px",
        fontFamily: "var(--font-fraunces), Georgia, serif",
        fontWeight: 800,
        fontSize: 32,
        lineHeight: 1.05,
        color: SPHERE_INK,
        letterSpacing: "-0.03em",
      }}
    >
      {children}
      {accent && (
        <>
          <br />
          <span style={{ fontStyle: "italic", color: SPHERE_HIGHLIGHT }}>{accent}</span>
        </>
      )}
    </h1>
  )
}

function SphereField({
  label, value, onChange, placeholder, type = "text",
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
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
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        style={{
          width: "100%",
          padding: "14px 18px",
          borderRadius: 16,
          background: SPHERE_CREAM,
          border: `1.5px solid ${SPHERE_INK}`,
          outline: "none",
          color: SPHERE_INK,
          fontFamily: "var(--font-inter), sans-serif",
          fontSize: 15,
          fontWeight: 500,
          letterSpacing: "-0.005em",
          boxSizing: "border-box",
        }}
      />
    </div>
  )
}
