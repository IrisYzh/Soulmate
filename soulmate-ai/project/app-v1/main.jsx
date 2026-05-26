// Main app — assembles the iOS frame, screens, bottom nav and Tweaks panel.

const { useState, useEffect } = React;

// Light pastel palettes — Tweaks lets the user swap.
const AURA_PALETTES = {
  sky: {
    label: "Sky · Mint",
    bg: "linear-gradient(180deg, #BFE3FF 0%, #D9F1E2 65%, #E5F4E4 100%)",
    pop1: "#FFD541",
    pop2: "#FF7A99",
  },
  peach: {
    label: "Peach · Cream",
    bg: "linear-gradient(180deg, #FFD7C2 0%, #FFE9CF 65%, #FFF1DE 100%)",
    pop1: "#FF7A99",
    pop2: "#9F7AEA",
  },
  lilac: {
    label: "Lilac · Rose",
    bg: "linear-gradient(180deg, #E2D6FF 0%, #FFD9E8 65%, #FFE9F0 100%)",
    pop1: "#FFD541",
    pop2: "#3FA9F5",
  },
};

// Primary accent options — solid hexes for buttons & badges.
const ACCENT_OPTIONS = ["#2D7CF6", "#FF7A99", "#37C879", "#9F7AEA"];

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "aura": "sky",
  "accent": "#2D7CF6",
  "playfulShapes": true,
  "startTab": "people"
}/*EDITMODE-END*/;

// Bottom nav — flat, white pill, sits inside the iOS safe area.
function BottomNav({ active, onChange, accent }) {
  const tabs = [
    { id: "explore", label: "Explore", Icon: Icons.Compass },
    { id: "group", label: "Group", Icon: Icons.Users },
    { id: "me", label: "Me", Icon: Icons.User },
  ];
  return (
    <div style={{
      flexShrink: 0,
      padding: "8px 16px 6px",
      display: "flex", justifyContent: "center",
    }}>
      <div style={{
        display: "flex",
        background: "#fff",
        border: "none",
        borderRadius: 28,
        padding: 6,
        gap: 4,
        boxShadow: "0 12px 28px rgba(15,50,80,0.10), 0 2px 6px rgba(15,50,80,0.04)",
      }}>
        {tabs.map((t) => {
          const isActive = active === t.id;
          return (
            <button key={t.id} onClick={() => onChange(t.id)} style={{
              padding: "10px 16px",
              borderRadius: 22,
              border: "none",
              background: isActive ? COLORS.ink : "transparent",
              color: isActive ? "#fff" : COLORS.ink2,
              cursor: "pointer",
              display: "flex", alignItems: "center", gap: 7,
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700, fontSize: 12.5,
              letterSpacing: "-0.005em",
              transition: "all 0.22s",
            }}>
              <t.Icon style={{ width: 16, height: 16 }} />
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Group chat — light theme, accent bubble for "you", soft gray for others.
function GroupChatScreen({ accent, onBack }) {
  const group = window.SOULMATE_DATA.GROUPS[0];
  const messages = [
    { who: "Maren", side: "left", text: "ok who\u2019s bringing the book recs", t: "9:14" },
    { who: "Theo", side: "left", text: "i have a Calvino. and a flask.", t: "9:15" },
    { who: "You", side: "right", text: "we\u2019re going to be the loudest table there", t: "9:16" },
    { who: "Noor", side: "left", text: "as we should 🌙", t: "9:17" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <div style={{ padding: "10px 18px 10px", flexShrink: 0, display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onBack} style={{
          width: 38, height: 38, borderRadius: "50%",
          background: "#fff",
          border: "none",
          color: COLORS.ink,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", padding: 0,
          boxShadow: COLORS.shadowCard,
        }}>
          <Icons.Close style={{ width: 14, height: 14 }} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 17, fontWeight: 800,
            color: COLORS.ink,
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>{group.title}</div>
          <div style={{
            fontSize: 11, fontWeight: 700,
            color: accent,
            display: "flex", alignItems: "center", gap: 5,
            marginTop: 3,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "#37C879",
            }} />
            {group.activeCount} active · meets {group.countdown}
          </div>
        </div>
        <div style={{ display: "flex" }}>
          {group.members.slice(0, 3).map((m, i) => (
            <div key={m.id} style={{
              width: 28, height: 28, borderRadius: "50%",
              overflow: "hidden", marginLeft: i === 0 ? 0 : -8,
              border: "2px solid #fff",
              boxShadow: "0 2px 6px rgba(15,50,80,0.10)",
            }}>
              <img src={m.face} alt={m.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, padding: "8px 18px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: m.side === "right" ? "flex-end" : "flex-start",
          }}>
            <div style={{
              maxWidth: "75%",
              padding: "10px 14px",
              borderRadius: m.side === "right" ? "20px 20px 6px 20px" : "20px 20px 20px 6px",
              background: m.side === "right" ? accent : "#fff",
              color: m.side === "right" ? "#fff" : COLORS.ink,
              fontSize: 14, lineHeight: 1.4,
              fontWeight: 500,
              boxShadow: m.side === "right"
                ? `0 4px 12px ${accent}40`
                : "0 4px 10px rgba(15,50,80,0.06)",
            }}>
              {m.side === "left" && (
                <div style={{
                  fontSize: 10.5, fontWeight: 800,
                  color: COLORS.ink3,
                  marginBottom: 3,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}>{m.who}</div>
              )}
              <span>{m.text}</span>
            </div>
          </div>
        ))}
        <div style={{
          textAlign: "center",
          fontSize: 10.5, letterSpacing: "0.08em",
          color: COLORS.ink3, fontWeight: 600,
          padding: "8px 0",
        }}>
          ── group disbands after the meetup ──
        </div>
      </div>

      <div style={{ padding: "8px 16px 14px", flexShrink: 0 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "10px 14px",
          borderRadius: 999,
          background: "#fff",
          boxShadow: "0 6px 14px rgba(15,50,80,0.08)",
        }}>
          <input
            type="text"
            placeholder="say something"
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              color: COLORS.ink, fontSize: 14,
              fontFamily: "'Inter', sans-serif",
            }}
          />
          <button style={{
            width: 34, height: 34, borderRadius: "50%",
            background: accent,
            border: "none", color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", padding: 0,
            boxShadow: `0 4px 10px ${accent}55`,
          }}>
            <Icons.Arrow style={{ width: 14, height: 14 }} />
          </button>
        </div>
      </div>
    </div>
  );
}

// Decorative playful shapes scattered in the background.
function PlayfulShapes({ pop1, pop2 }) {
  return (
    <svg viewBox="0 0 400 860" preserveAspectRatio="none" style={{
      position: "absolute", inset: 0, width: "100%", height: "100%",
      pointerEvents: "none", opacity: 0.55,
    }}>
      {/* big sun */}
      <circle cx="340" cy="80" r="36" fill={pop1} opacity="0.45" />
      {/* small heart-ish circle */}
      <circle cx="50" cy="200" r="18" fill={pop2} opacity="0.40" />
      {/* squiggle */}
      <path d="M 20 540 Q 35 525, 50 540 T 80 540 T 110 540" fill="none" stroke={pop2} strokeWidth="4" strokeLinecap="round" opacity="0.40" />
      {/* dot cluster */}
      <circle cx="370" cy="500" r="5" fill={pop1} opacity="0.55" />
      <circle cx="356" cy="514" r="3" fill={pop1} opacity="0.45" />
      <circle cx="380" cy="520" r="2.5" fill={pop1} opacity="0.55" />
      {/* triangle */}
      <path d="M 30 720 L 50 750 L 10 750 Z" fill={pop2} opacity="0.30" />
    </svg>
  );
}

// --- App root ----------------------------------------------------------------
function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  const accent = t.accent || "#2D7CF6";
  const aura = AURA_PALETTES[t.aura] || AURA_PALETTES.sky;

  const [screen, setScreen] = useState("explore");
  const hashTab = (typeof window !== "undefined" && /tab=(people|group)/.exec(window.location.hash || "")?.[1]) || null;
  const [exploreTab, setExploreTab] = useState(hashTab || t.startTab || "people");
  const [peopleIdx, setPeopleIdx] = useState(0);
  const [groupIdx, setGroupIdx] = useState(0);
  const [meMode, setMeMode] = useState("profile");

  useEffect(() => {
    setExploreTab(t.startTab || "people");
  }, [t.startTab]);

  const currentUser = window.SOULMATE_DATA.CURRENT_USER;

  const auraBg = (
    <div style={{
      position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
      background: aura.bg,
    }}>
      {t.playfulShapes && <PlayfulShapes pop1={aura.pop1} pop2={aura.pop2} />}
    </div>
  );

  const screenComp = (() => {
    switch (screen) {
      case "group":
        return <GroupLobbyPage accent={accent} currentUser={currentUser} onNavigate={setScreen} />;
      case "me":
        return <MePage accent={accent} currentUser={currentUser} onNavigate={setScreen} mode={meMode} setMode={setMeMode} />;
      case "chat":
        return <GroupChatScreen accent={accent} onBack={() => setScreen("group")} />;
      default:
        return (
          <ExplorePage
            tab={exploreTab}
            setTab={setExploreTab}
            peopleIdx={peopleIdx}
            setPeopleIdx={setPeopleIdx}
            groupIdx={groupIdx}
            setGroupIdx={setGroupIdx}
            accent={accent}
            onNavigate={setScreen}
            currentUser={currentUser}
          />
        );
    }
  })();

  return (
    <>
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50%      { transform: scale(1.5); opacity: 0.6; }
        }
        @keyframes bounce-dot {
          0%, 80%, 100% { transform: scale(0.5); opacity: 0.5; }
          40%           { transform: scale(1); opacity: 1; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .screen-enter { opacity: 1; animation: fade-in 0.28s ease-out; }
        .screen-root ::-webkit-scrollbar { display: none; }
        .screen-root * { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="device-fit">
        <IOSDevice width={400} height={860}>
        <div className="screen-root" style={{
          position: "relative", width: "100%", height: "100%",
          overflow: "hidden",
          color: COLORS.ink,
          paddingTop: 54,
          paddingBottom: 22,
          display: "flex", flexDirection: "column",
        }}>
          {auraBg}

          <div key={screen} className="screen-enter" style={{
            position: "relative", zIndex: 1,
            flex: 1, minHeight: 0,
            display: "flex", flexDirection: "column",
          }}>
            <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
              {screenComp}
            </div>

            {screen !== "chat" && (
              <BottomNav active={screen} onChange={setScreen} accent={accent} />
            )}
          </div>
        </div>
      </IOSDevice>
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Background">
          <TweakRadio
            label="Palette"
            value={t.aura}
            onChange={(v) => setTweak("aura", v)}
            options={Object.entries(AURA_PALETTES).map(([k, v]) => ({ value: k, label: v.label }))}
          />
          <TweakColor
            label="Accent"
            value={t.accent}
            onChange={(v) => setTweak("accent", v)}
            options={ACCENT_OPTIONS}
          />
          <TweakToggle label="Playful shapes" value={t.playfulShapes} onChange={(v) => setTweak("playfulShapes", v)} />
        </TweakSection>

        <TweakSection label="Quick jump">
          <TweakRadio
            label="Explore tab"
            value={t.startTab}
            onChange={(v) => setTweak("startTab", v)}
            options={[
              { value: "people", label: "People" },
              { value: "group", label: "Group" },
            ]}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <TweakButton label="Explore" onClick={() => setScreen("explore")} />
            <TweakButton label="Group lobby" onClick={() => setScreen("group")} />
            <TweakButton label="Chat" onClick={() => setScreen("chat")} />
            <TweakButton label="Me · profile" onClick={() => { setScreen("me"); setMeMode("profile"); }} />
            <TweakButton label="Me · upload" onClick={() => { setScreen("me"); setMeMode("upload"); }} />
          </div>
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("stage"));
root.render(<App />);
