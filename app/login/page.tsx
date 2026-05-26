"use client"

import { Suspense, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2, SPHERE_HIGHLIGHT,
} from "@/components/sphere/tokens"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get("next") ?? "/me"

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createBrowserClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    router.push(next)
    router.refresh()
  }

  return (
    <form onSubmit={handleLogin}>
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
        {loading ? "signing in…" : "sign in"}
      </button>
    </form>
  )
}

export default function LoginPage() {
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
          welcome back
        </div>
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
          good to see <span style={{ fontStyle: "italic", color: SPHERE_HIGHLIGHT }}>you again.</span>
        </h1>

        <Suspense>
          <LoginForm />
        </Suspense>

        <p
          style={{
            marginTop: 22,
            textAlign: "center",
            fontFamily: "var(--font-inter), sans-serif",
            fontSize: 13,
            color: SPHERE_INK2,
          }}
        >
          new here?{" "}
          <Link
            href="/signup"
            style={{ color: SPHERE_HIGHLIGHT, fontWeight: 700, textDecoration: "none" }}
          >
            sign up
          </Link>
        </p>
      </div>
    </main>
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
        autoComplete={type === "password" ? "current-password" : type}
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
