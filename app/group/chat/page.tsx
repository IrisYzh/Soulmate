"use client"

import { useEffect, useRef, useState, useCallback, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase/client"
import * as Icons from "@/components/sphere/icons"
import {
  SPHERE_BG, SPHERE_CREAM, SPHERE_INK, SPHERE_INK2,
  SPHERE_PALETTE, SPHERE_SHAPES, groupAccent,
} from "@/components/sphere/tokens"

interface Message {
  id: string
  user_id: string
  message: string
  created_at: string
  avatar_url: string | null
}

interface GroupMeta {
  title: string | null
  suggested_scene: string | null
  meeting_at: string | null
}

interface MemberSummary {
  id: string
  name: string
  signedUrl: string | null
}

interface Countdown {
  d: number; h: number; m: number; s: number; over: boolean
}

function formatMeetingLabel(iso: string | null): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]
  const h = d.getHours()
  const m = d.getMinutes()
  const ampm = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 || 12
  return `${day} · ${h12}:${String(m).padStart(2, "0")} ${ampm}`
}

function computeCountdown(meetingAtIso: string | null, now: number): Countdown {
  if (!meetingAtIso) return { d: 0, h: 0, m: 0, s: 0, over: true }
  const target = new Date(meetingAtIso).getTime()
  let ms = target - now
  if (Number.isNaN(target) || ms <= 0) return { d: 0, h: 0, m: 0, s: 0, over: true }
  const d = Math.floor(ms / 86_400_000); ms -= d * 86_400_000
  const h = Math.floor(ms / 3_600_000);  ms -= h * 3_600_000
  const m = Math.floor(ms / 60_000);     ms -= m * 60_000
  const s = Math.floor(ms / 1_000)
  return { d, h, m, s, over: false }
}

export default function GroupChatPage() {
  return (
    <Suspense>
      <GroupChatContent />
    </Suspense>
  )
}

function GroupChatContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const groupId = searchParams.get("groupId")

  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [group, setGroup] = useState<GroupMeta | null>(null)
  const [members, setMembers] = useState<MemberSummary[]>([])
  const currentUserId = useRef<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Real countdown derived from group.meeting_at — ticks every second.
  const [timeLeft, setTimeLeft] = useState<Countdown>({ d: 0, h: 0, m: 0, s: 0, over: true })
  useEffect(() => {
    if (!group?.meeting_at) return
    function tick() {
      setTimeLeft(computeCountdown(group?.meeting_at ?? null, Date.now()))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [group?.meeting_at])

  const fetchMessages = useCallback(async () => {
    if (!groupId) return
    try {
      const res = await fetch(`/api/messages?groupId=${groupId}`)
      const json = await res.json()
      if (res.ok) setMessages(json.messages)
    } catch {
      /* silent */
    }
  }, [groupId])

  useEffect(() => {
    if (!groupId) {
      router.replace("/group")
      return
    }
    const id = groupId
    async function init() {
      const supabase = createBrowserClient()
      const { data: { user } } = await supabase.auth.getUser()
      currentUserId.current = user?.id ?? null
      setLoading(true)
      // Two parallel fetches: messages (signed avatar URLs per sender) and
      // the group meta + members list (signed avatar URLs per member).
      const [, groupRes] = await Promise.all([
        fetchMessages(),
        fetch(`/api/groups?id=${encodeURIComponent(id)}`, { cache: "no-store" }),
      ])
      if (groupRes.ok) {
        const json = await groupRes.json()
        setGroup(json.group as GroupMeta)
        setMembers((json.members ?? []) as MemberSummary[])
      }
      setLoading(false)
    }
    init()
  }, [groupId, router, fetchMessages])

  useEffect(() => {
    // Scroll within the messages container only — using { block: "nearest" }
    // prevents the browser from scrolling the page/body, which was pushing
    // the chat header off-screen on initial load.
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
  }, [messages])

  async function handleSend() {
    const text = input.trim()
    if (!text || !groupId || sending) return
    setSending(true)
    setError(null)
    setInput("")
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, message: text }),
      })
      if (!res.ok) {
        const json = await res.json()
        throw new Error(json.error ?? "Failed to send.")
      }
      await fetchMessages()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send message.")
      setInput(text)
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const hasText = input.trim().length > 0
  const accent = groupAccent(groupId)
  const meetingLabel = formatMeetingLabel(group?.meeting_at ?? null)
  const visibleMembers = members.slice(0, 3)
  const extraCount = Math.max(0, members.length - visibleMembers.length)

  return (
    <div
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        // Leave room for the bottom nav (~80px). The nav stays visible underneath.
        bottom: 80,
        display: "flex",
        flexDirection: "column",
        background: SPHERE_BG,
        // Below the nav (z-50) so the pill always stays clickable.
        zIndex: 40,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "max(env(safe-area-inset-top), 14px) 20px 10px",
          flexShrink: 0,
          display: "flex", alignItems: "center", gap: 12,
        }}
      >
        <Link
          href="/group"
          aria-label="Back to circle list"
          className="btn-press"
          style={{
            width: 42, height: 42, borderRadius: 13,
            background: "transparent",
            border: `1.5px solid ${SPHERE_INK}`,
            color: SPHERE_INK,
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 0, flexShrink: 0,
            textDecoration: "none",
          }}
        >
          <Icons.Close style={{ width: 14, height: 14 }} />
        </Link>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontWeight: 800,
              fontStyle: "italic",
              fontSize: 19,
              lineHeight: 1.05,
              color: SPHERE_INK,
              letterSpacing: "-0.02em",
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}
          >
            {group?.title ? `${group.title}.` : "your circle."}
          </div>
          <div
            style={{
              fontFamily: "var(--font-inter), sans-serif",
              fontSize: 11, fontWeight: 600,
              color: SPHERE_INK2,
              marginTop: 2,
              display: "flex", alignItems: "center", gap: 5,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5BA672", flexShrink: 0 }} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
              {members.length > 0
                ? `${members.length} active`
                : `${messages.length} ${messages.length === 1 ? "message" : "messages"}`}
            </span>
          </div>
        </div>

        {/* Stacked member avatars — tap one to jump into the circle details page */}
        {visibleMembers.length > 0 && (
          <div style={{ display: "flex", flexShrink: 0 }}>
            {visibleMembers.map((m, i) => {
              const c = SPHERE_PALETTE[["kiwi", "pink", "marigold"][i % 3]]
              return (
                <Link
                  key={m.id}
                  href={`/circle/${groupId}`}
                  className="btn-press"
                  aria-label={`View circle details`}
                  style={{
                    width: 30, height: 30,
                    borderRadius: SPHERE_SHAPES[i % SPHERE_SHAPES.length],
                    overflow: "hidden",
                    background: c.bg,
                    marginLeft: i === 0 ? 0 : -8,
                    border: `2px solid ${SPHERE_BG}`,
                    position: "relative",
                    textDecoration: "none",
                  }}
                >
                  {m.signedUrl ? (
                    <Image
                      src={m.signedUrl}
                      alt={m.name}
                      fill
                      sizes="30px"
                      className="object-cover"
                      style={{ objectPosition: "center 25%" }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "100%", height: "100%",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        color: c.ink, fontSize: 11, fontWeight: 700,
                        fontFamily: "var(--font-inter), sans-serif",
                      }}
                    >
                      {m.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </Link>
              )
            })}
            {extraCount > 0 && (
              <div
                style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: SPHERE_CREAM,
                  color: SPHERE_INK,
                  fontFamily: "var(--font-inter), sans-serif",
                  fontWeight: 700, fontSize: 10,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginLeft: -8,
                  border: `2px solid ${SPHERE_BG}`,
                }}
              >
                +{extraCount}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Countdown card — chip = meeting time, then "MEETING IN · scene", then live grid */}
      {group?.meeting_at && !timeLeft.over && (
        <div style={{ padding: "0 18px 10px", flexShrink: 0 }}>
          <div
            style={{
              background: SPHERE_CREAM,
              borderRadius: 18,
              padding: "12px 14px 14px",
            }}
          >
            {meetingLabel && (
              <div style={{ display: "inline-flex", marginBottom: 8 }}>
                <span
                  style={{
                    fontFamily: "var(--font-fraunces), Georgia, serif",
                    fontStyle: "italic",
                    fontWeight: 600,
                    fontSize: 12,
                    color: accent.ink,
                    background: accent.bg,
                    padding: "3px 11px",
                    borderRadius: 999,
                  }}
                >
                  {meetingLabel}
                </span>
              </div>
            )}

            {group.suggested_scene && (
              <div
                style={{
                  fontFamily: "var(--font-inter), sans-serif",
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.10em",
                  color: SPHERE_INK2,
                  textTransform: "uppercase",
                  marginBottom: 8,
                  display: "flex", alignItems: "center", gap: 6,
                }}
              >
                <Icons.Pin style={{ width: 11, height: 11, flexShrink: 0 }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  meeting in · {group.suggested_scene}
                </span>
              </div>
            )}

            <div style={{ display: "flex", gap: 6 }}>
              {[
                { v: timeLeft.d, l: "DAYS" },
                { v: timeLeft.h, l: "HRS" },
                { v: timeLeft.m, l: "MIN" },
                { v: timeLeft.s, l: "SEC" },
              ].map((t, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    background: SPHERE_BG,
                    borderRadius: 12,
                    padding: "8px 4px 6px",
                    textAlign: "center",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-fraunces), Georgia, serif",
                      fontWeight: 800,
                      fontSize: 18,
                      lineHeight: 1,
                      color: SPHERE_INK,
                      letterSpacing: "-0.03em",
                    }}
                  >
                    {String(t.v).padStart(2, "0")}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-inter), sans-serif",
                      fontSize: 9,
                      fontWeight: 700,
                      letterSpacing: "0.10em",
                      color: SPHERE_INK2,
                      marginTop: 3,
                    }}
                  >
                    {t.l}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div
        className="sphere-scroll native-scroll"
        style={{
          flex: 1,
          padding: "8px 20px",
          overflowY: "auto",
          display: "flex", flexDirection: "column", gap: 10,
        }}
      >
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
            <Spinner />
          </div>
        ) : messages.length === 0 ? (
          <div
            style={{
              display: "flex", alignItems: "center", justifyContent: "center", height: "100%",
              fontFamily: "var(--font-fraunces), Georgia, serif",
              fontStyle: "italic",
              fontSize: 14,
              color: SPHERE_INK2,
              textAlign: "center",
              padding: "0 24px",
            }}
          >
            no messages yet — say hi to your circle.
          </div>
        ) : (
          <>
            {messages.map((msg, i) => {
              const isMe = msg.user_id === currentUserId.current
              const prev = messages[i - 1]
              const showAvatar = !isMe && (!prev || prev.user_id !== msg.user_id)
              const swatch = SPHERE_PALETTE[["kiwi", "pink", "marigold", "lilac"][hashStr(msg.user_id) % 4]]
              return (
                <div
                  key={msg.id}
                  style={{
                    display: "flex",
                    flexDirection: isMe ? "row-reverse" : "row",
                    alignItems: "flex-end",
                    gap: 8,
                    marginTop: showAvatar && i > 0 ? 6 : 0,
                  }}
                >
                  {!isMe ? (
                    <div
                      style={{
                        width: 32, height: 32,
                        borderRadius: SPHERE_SHAPES[hashStr(msg.user_id) % SPHERE_SHAPES.length],
                        flexShrink: 0,
                        position: "relative",
                        overflow: "hidden",
                        background: swatch.bg,
                        visibility: showAvatar ? "visible" : "hidden",
                      }}
                    >
                      {msg.avatar_url ? (
                        <Image src={msg.avatar_url} alt="" fill sizes="32px" className="object-cover" />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: swatch.ink, fontSize: 12, fontWeight: 700 }}>
                          ?
                        </div>
                      )}
                    </div>
                  ) : null}

                  <div
                    style={{
                      maxWidth: "76%",
                      padding: "10px 14px",
                      borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                      background: isMe ? SPHERE_INK : SPHERE_CREAM,
                      color: isMe ? SPHERE_CREAM : SPHERE_INK,
                      fontFamily: "var(--font-inter), sans-serif",
                      fontSize: 14,
                      lineHeight: 1.4,
                      fontWeight: 500,
                      letterSpacing: "-0.005em",
                      wordBreak: "break-word",
                    }}
                  >
                    {msg.message}
                  </div>
                </div>
              )
            })}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {error && (
        <div style={{ padding: "8px 20px", flexShrink: 0 }}>
          <p style={{ fontSize: 12, color: "#C2362A", fontFamily: "var(--font-inter), sans-serif" }}>{error}</p>
        </div>
      )}

      {/* Input bar */}
      <div style={{ padding: "8px 18px 20px", flexShrink: 0 }}>
        <div
          style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "8px 8px 8px 16px",
            borderRadius: 999,
            background: SPHERE_CREAM,
            border: `1.5px solid ${SPHERE_INK}`,
          }}
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="say something"
            disabled={sending}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: SPHERE_INK,
              fontSize: 14,
              fontFamily: "var(--font-inter), sans-serif",
              minWidth: 0,
              opacity: sending ? 0.6 : 1,
            }}
          />
          <button
            onClick={hasText ? handleSend : undefined}
            disabled={sending || !hasText}
            aria-label="Send"
            className="btn-press"
            style={{
              width: 36, height: 36, borderRadius: "50%",
              background: hasText ? SPHERE_INK : "rgba(23,20,21,0.18)",
              border: "none",
              color: SPHERE_CREAM,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: hasText && !sending ? "pointer" : "default",
              padding: 0,
            }}
          >
            {sending ? <Spinner small /> : <Icons.Arrow style={{ width: 14, height: 14 }} />}
          </button>
        </div>
      </div>
    </div>
  )
}

function hashStr(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

function Spinner({ small = false }: { small?: boolean }) {
  const sz = small ? 14 : 20
  return (
    <svg className="animate-spin" fill="none" viewBox="0 0 24 24" style={{ width: sz, height: sz, color: SPHERE_INK2 }}>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}
