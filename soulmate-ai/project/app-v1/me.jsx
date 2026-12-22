// Me page — Soul Profile (confirmed) and Upload Flow (landing). Flat, light theme.

function MePage({ accent, currentUser, onNavigate, mode, setMode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <AppHeader
        avatarSrc={currentUser.face}
        accent={accent}
        notifCount={0}
        onAvatarClick={() => {}}
        onBellClick={() => {}}
      />

      <div style={{ padding: "0 22px 12px", flexShrink: 0, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 11, fontWeight: 700,
            letterSpacing: "0.06em",
            color: accent,
            textTransform: "uppercase",
            marginBottom: 6,
          }}>
            Your soul profile
          </div>
          <h1 style={{
            margin: 0,
            fontFamily: "'Inter', sans-serif",
            fontSize: 26, fontWeight: 800,
            letterSpacing: "-0.035em",
            color: COLORS.ink,
            lineHeight: 1.05,
          }}>
            {mode === "profile" ? "What the AI saw" : "Two photos. One soul."}
          </h1>
        </div>

        <button onClick={() => setMode(mode === "profile" ? "upload" : "profile")} style={{
          padding: "8px 12px",
          borderRadius: 999,
          background: "#fff",
          border: "none",
          color: COLORS.ink2,
          fontSize: 11.5, fontWeight: 700,
          letterSpacing: "-0.005em",
          cursor: "pointer",
          fontFamily: "'Inter', sans-serif",
          display: "flex", alignItems: "center", gap: 5,
          boxShadow: "0 4px 10px rgba(15,50,80,0.08)",
          flexShrink: 0,
        }}>
          <Icons.Refresh style={{ width: 11, height: 11 }} />
          {mode === "profile" ? "Re-shoot" : "Demo"}
        </button>
      </div>

      <div style={{ flex: 1, padding: "0 20px 16px", overflowY: "auto", overscrollBehavior: "contain" }}>
        {mode === "profile"
          ? <SoulProfile accent={accent} currentUser={currentUser} />
          : <UploadFlow accent={accent} onComplete={() => setMode("profile")} />}
      </div>
    </div>
  );
}

function SoulProfile({ accent, currentUser }) {
  return (
    <div>
      {/* hero — face photo card + tilted "space" photo behind */}
      <div style={{
        position: "relative",
        height: 280,
        marginBottom: 16,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {/* yellow squiggle accent */}
        <svg viewBox="0 0 80 30" style={{ position: "absolute", top: 8, left: 18, width: 60, height: 24 }}>
          <path d="M2 16 Q 15 2, 28 16 T 54 16 T 78 16" fill="none" stroke="#FFD541" strokeWidth="4" strokeLinecap="round" />
        </svg>
        {/* heart accent */}
        <div style={{
          position: "absolute", top: 22, right: 22,
          width: 32, height: 32, borderRadius: "50%",
          background: "#FF7A99",
          color: "#fff",
          display: "flex", alignItems: "center", justifyContent: "center",
          transform: "rotate(8deg)",
          boxShadow: "0 6px 14px rgba(255,122,153,0.40)",
        }}>
          <Icons.Heart style={{ width: 16, height: 16 }} />
        </div>

        {/* space photo behind, tilted */}
        <div style={{ position: "absolute", left: 30, top: 36, transform: "rotate(-8deg)" }}>
          <PhotoCard
            src="https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=400&q=80&auto=format&fit=crop"
            alt="Your space" width={140} height={180} radius={22}
          />
        </div>
        {/* face card on top */}
        <div style={{ position: "absolute", right: 30, top: 14, transform: "rotate(5deg)" }}>
          <PhotoCard
            src={currentUser.face} alt="Your face"
            width={170} height={220} radius={24}
          />
        </div>

        {/* lock label */}
        <div style={{
          position: "absolute", left: 50, bottom: 0,
          padding: "5px 10px",
          borderRadius: 999,
          background: "#fff",
          fontSize: 10, fontWeight: 700, letterSpacing: "0.06em",
          color: COLORS.ink2,
          display: "flex", alignItems: "center", gap: 5,
          boxShadow: "0 4px 10px rgba(15,50,80,0.10)",
          transform: "rotate(-6deg)",
        }}>
          <Icons.Lock style={{ width: 10, height: 10 }} /> SPACE · PRIVATE
        </div>
      </div>

      {/* Identity */}
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <h2 style={{
          margin: 0,
          fontFamily: "'Inter', sans-serif",
          fontSize: 32, fontWeight: 800,
          letterSpacing: "-0.035em",
          color: COLORS.ink,
          lineHeight: 1,
        }}>
          {currentUser.name === "You" ? "Wren" : currentUser.name}
          <span style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 16, fontWeight: 600,
            color: COLORS.ink3,
            marginLeft: 8,
          }}>
            · 28
          </span>
        </h2>
      </div>

      {/* AI-generated paragraph */}
      <div style={{
        position: "relative",
        padding: "18px 20px",
        borderRadius: 22,
        background: "#fff",
        marginBottom: 18,
        boxShadow: COLORS.shadowCard,
      }}>
        <div style={{
          fontSize: 10.5, fontWeight: 700,
          letterSpacing: "0.10em",
          color: accent, textTransform: "uppercase",
          marginBottom: 10,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <Icons.Spark style={{ width: 11, height: 11 }} />
          GPT-4o · read in 28s
        </div>
        <p style={{
          margin: 0,
          fontFamily: "'Inter', sans-serif",
          fontSize: 14.5, lineHeight: 1.5, fontWeight: 500,
          color: COLORS.ink,
          letterSpacing: "-0.005em",
        }}>
          You build small worlds. Books leaning against records, one lamp on past midnight,
          a kitchen where someone&rsquo;s always almost making tea. You read more than you talk
          but you talk well — the way you arrange your shelves says you&rsquo;d rather be understood
          than impressive.
        </p>
      </div>

      {/* Lifestyle tags */}
      <SectionLabel>Lifestyle tags · {currentUser.tags.length}</SectionLabel>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "0 6px 18px" }}>
        {currentUser.tags.map((t) => (
          <Tag key={t} label={SOULMATE_DATA.TAG_LABEL[t] || t} shared accent={accent} />
        ))}
        <button style={{
          padding: "6px 11px",
          borderRadius: 999,
          background: "transparent",
          border: `1.5px dashed ${COLORS.ink3}`,
          color: COLORS.ink2,
          fontSize: 12, fontWeight: 600,
          cursor: "pointer",
          fontFamily: "'Inter', sans-serif",
          display: "flex", alignItems: "center", gap: 4,
        }}>
          <Icons.Plus style={{ width: 11, height: 11 }} />
          add
        </button>
      </div>

      {/* Stats row */}
      <SectionLabel>What's happening</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
        <StatCard label="Likes received" value="14" accent={accent} bg="#FFE2B5" />
        <StatCard label="Groups joined" value="2" accent={accent} sub="active" bg="#CDEFD9" />
        <StatCard label="Mutual vibes" value="38" accent={accent} bg="#C7E7FF" />
        <StatCard label="Soul score" value="92" accent={accent} sub="of 100" bg="#E2D6FF" />
      </div>
    </div>
  );
}

function StatCard({ label, value, accent, sub, bg }) {
  return (
    <div style={{
      padding: "16px 14px 14px",
      borderRadius: 20,
      background: bg || "#fff",
      boxShadow: "0 4px 12px rgba(15,50,80,0.06)",
    }}>
      <div style={{
        fontSize: 10.5, fontWeight: 700,
        letterSpacing: "0.06em",
        color: COLORS.ink2, textTransform: "uppercase",
        marginBottom: 8,
      }}>
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <div style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 30, fontWeight: 800,
          color: COLORS.ink,
          letterSpacing: "-0.035em",
          lineHeight: 1,
        }}>
          {value}
        </div>
        {sub && (
          <div style={{
            fontSize: 10.5, color: COLORS.ink2, fontWeight: 700,
            letterSpacing: "0.04em",
          }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

function UploadFlow({ accent, onComplete }) {
  const [step, setStep] = React.useState(0);
  const faceFilled = step >= 1;
  const spaceFilled = step >= 2;

  React.useEffect(() => {
    if (step === 3) {
      const t = setTimeout(onComplete, 2400);
      return () => clearTimeout(t);
    }
  }, [step]);

  return (
    <div>
      <p style={{
        margin: "0 0 22px",
        fontSize: 13.5, lineHeight: 1.55,
        color: COLORS.ink2,
        fontWeight: 500,
      }}>
        Skip the boring forms. Upload one face, one space — the AI reads your vibe and finds humans
        who&rsquo;d get you in the wild.
      </p>

      <UploadZone
        label="Your face"
        sub="A casual self-portrait. No filters please."
        filled={faceFilled}
        accent={accent}
        onClick={() => setStep(Math.max(step, 1))}
        previewSrc="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&q=80&auto=format&fit=crop"
      />

      <UploadZone
        label="Your space"
        sub="A corner of where you live. AI sees it — humans don't."
        filled={spaceFilled}
        accent={accent}
        onClick={() => setStep(Math.max(step, 2))}
        previewSrc="https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=300&q=80&auto=format&fit=crop"
        privateBadge
      />

      <button
        disabled={!(faceFilled && spaceFilled) || step === 3}
        onClick={() => setStep(3)}
        style={{
          width: "100%",
          padding: "16px",
          borderRadius: 22,
          border: "none",
          cursor: (faceFilled && spaceFilled && step !== 3) ? "pointer" : "not-allowed",
          background: (faceFilled && spaceFilled) ? COLORS.ink : "#E0E6EC",
          color: (faceFilled && spaceFilled) ? "#fff" : COLORS.ink3,
          fontWeight: 700, fontSize: 15,
          letterSpacing: "-0.005em",
          fontFamily: "'Inter', sans-serif",
          boxShadow: (faceFilled && spaceFilled) ? "0 10px 22px rgba(15,50,80,0.18)" : "none",
          marginTop: 12,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}
      >
        {step === 3
          ? <><AnalyzingDots accent="#fff" /> Reading your soul…</>
          : <>Generate soul profile <Icons.Spark style={{ width: 14, height: 14 }} /></>}
      </button>

      <div style={{
        marginTop: 14,
        fontSize: 11, letterSpacing: "0.04em",
        color: COLORS.ink3,
        textAlign: "center",
        fontWeight: 600,
      }}>
        ~28 sec · powered by gpt-4o vision
      </div>
    </div>
  );
}

function UploadZone({ label, sub, filled, accent, onClick, previewSrc, privateBadge }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        marginBottom: 12,
        padding: filled ? 0 : "20px",
        borderRadius: 22,
        background: "#fff",
        border: filled ? "none" : `2px dashed ${COLORS.ink3}66`,
        cursor: "pointer",
        textAlign: "left",
        display: "flex", alignItems: "center", gap: 14,
        overflow: "hidden",
        position: "relative",
        transition: "all 0.25s",
        boxShadow: filled ? COLORS.shadowCard : "none",
      }}
    >
      {filled ? (
        <>
          <div style={{ width: 90, height: 90, flexShrink: 0, position: "relative" }}>
            <img src={previewSrc} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover" }} draggable={false} />
          </div>
          <div style={{ flex: 1, padding: "10px 14px 10px 0" }}>
            <div style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 16, fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.025em",
              marginBottom: 4,
            }}>
              {label}
            </div>
            <div style={{
              fontSize: 11.5, color: "#37C879", fontWeight: 700,
              letterSpacing: "-0.005em",
              display: "flex", alignItems: "center", gap: 4,
            }}>
              ✓ ready{privateBadge ? " · private" : ""}
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={{
            width: 56, height: 56,
            borderRadius: 18,
            background: "#F0F4F8",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: COLORS.ink2,
            flexShrink: 0,
          }}>
            <Icons.Plus style={{ width: 22, height: 22 }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 16, fontWeight: 800,
              color: COLORS.ink,
              letterSpacing: "-0.025em",
              marginBottom: 4,
            }}>
              {label}
            </div>
            <div style={{
              fontSize: 12, color: COLORS.ink2,
              lineHeight: 1.4, fontWeight: 500,
            }}>
              {sub}
            </div>
          </div>
        </>
      )}
    </button>
  );
}

function AnalyzingDots({ accent = "currentColor" }) {
  return (
    <span style={{ display: "inline-flex", gap: 3 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: 5, height: 5, borderRadius: "50%",
          background: accent,
          animation: `bounce-dot 1.2s ${i * 0.15}s infinite ease-in-out`,
        }} />
      ))}
    </span>
  );
}

Object.assign(window, { MePage, SoulProfile, UploadFlow, UploadZone, AnalyzingDots, StatCard });
