// Main app — assembles the iOS frame, screens, bottom nav and Tweaks panel.

const { useState, useEffect } = React;

// Near-white palettes — white default, plus subtle warm/cool/neutral off-whites.
const AURA_PALETTES = {
  white: {
    label: "Pure white",
    bg: "#FFFFFF",
    pop1: "#E8C46A",
    pop2: "#D98A8A",
  },
  bone: {
    label: "Bone (warm)",
    bg: "linear-gradient(180deg, #FAF7F2 0%, #F5F1E9 60%, #F2EDE3 100%)",
    pop1: "#E8C46A",
    pop2: "#D98A8A",
  },
  mist: {
    label: "Mist (cool)",
    bg: "linear-gradient(180deg, #F6F8FA 0%, #EFF3F7 60%, #EAEFF4 100%)",
    pop1: "#8FB0D6",
    pop2: "#C8A8D6",
  },
  stone: {
    label: "Stone (neutral)",
    bg: "linear-gradient(180deg, #F4F4F2 0%, #EDEDEA 60%, #E8E8E4 100%)",
    pop1: "#C9B89A",
    pop2: "#A8B5A8",
  },
};

// Primary accent options — curated, distinct hues that read well on both
// solid white and frosted-glass backgrounds.
const ACCENT_OPTIONS = [
  "#3683F1",  // highlight blue (default)
  "#171415",  // brown-black
  "#E84C30",  // ember
  "#1F4A40",  // forest
  "#C2548E",  // berry rose
  "#EBC265",  // marigold
];

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#3683F1",
  "startTab": "people"
}/*EDITMODE-END*/;

// Bottom nav — sphere style: outline pill, brown active fill.
function BottomNav({ active, onChange, accent }) {
  const tabs = [
    { id: "explore", label: "explore", Icon: Icons.Compass },
    { id: "group", label: "circle", Icon: Icons.Users },
    { id: "me", label: "me", Icon: Icons.User },
  ];
  const ink = "#171415";
  return (
    <div style={{
      flexShrink: 0,
      padding: "8px 18px 6px",
      display: "flex", justifyContent: "center",
    }}>
      <div style={{
        display: "flex",
        background: "#FBF6EC",
        border: `1.5px solid ${ink}`,
        borderRadius: 999,
        padding: 5,
        gap: 4,
      }}>
        {tabs.map((t) => {
          const isActive = active === t.id;
          return (
            <button key={t.id} onClick={() => onChange(t.id)} style={{
              padding: "9px 14px",
              borderRadius: 999,
              border: "none",
              background: isActive ? ink : "transparent",
              color: isActive ? "#FBF6EC" : ink,
              cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6,
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600, fontSize: 12.5,
              letterSpacing: "-0.005em",
              transition: "all 0.22s",
            }}>
              <t.Icon style={{ width: 15, height: 15 }} />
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

// Decorative playful shapes scattered in the background — subtle on near-white.
function PlayfulShapes({ pop1, pop2 }) {
  return (
    <svg viewBox="0 0 400 860" preserveAspectRatio="none" style={{
      position: "absolute", inset: 0, width: "100%", height: "100%",
      pointerEvents: "none", opacity: 0.42,
    }}>
      <circle cx="340" cy="80" r="36" fill={pop1} opacity="0.30" />
      <circle cx="50" cy="200" r="18" fill={pop2} opacity="0.28" />
      <path d="M 20 540 Q 35 525, 50 540 T 80 540 T 110 540" fill="none" stroke={pop2} strokeWidth="3.5" strokeLinecap="round" opacity="0.30" />
      <circle cx="370" cy="500" r="5" fill={pop1} opacity="0.40" />
      <circle cx="356" cy="514" r="3" fill={pop1} opacity="0.32" />
      <circle cx="380" cy="520" r="2.5" fill={pop1} opacity="0.40" />
      <path d="M 30 720 L 50 750 L 10 750 Z" fill={pop2} opacity="0.22" />
    </svg>
  );
}

// Big soft accent-tinted blobs — only shown in frosted theme, so the
// translucent surfaces have rich color to refract through.
function FrostedAuraBlobs({ accent, pop1, pop2 }) {
  return (
    <svg viewBox="0 0 400 860" preserveAspectRatio="none" style={{
      position: "absolute", inset: 0, width: "100%", height: "100%",
      pointerEvents: "none",
    }}>
      <defs>
        <radialGradient id="frosted-blob-1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="frosted-blob-2">
          <stop offset="0%" stopColor={pop1} stopOpacity="0.50" />
          <stop offset="100%" stopColor={pop1} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="frosted-blob-3">
          <stop offset="0%" stopColor={pop2} stopOpacity="0.48" />
          <stop offset="100%" stopColor={pop2} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="80"  cy="120" r="220" fill="url(#frosted-blob-1)" />
      <circle cx="360" cy="380" r="240" fill="url(#frosted-blob-2)" />
      <circle cx="100" cy="700" r="260" fill="url(#frosted-blob-3)" />
      <circle cx="320" cy="780" r="180" fill="url(#frosted-blob-1)" />
    </svg>
  );
}

// --- App root ----------------------------------------------------------------
function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  const accent = t.accent || "#3683F1";

  const [screen, setScreen] = useState("explore");
  // allow #tab=group hash to preselect group tab when embedded.
  const hashTab = (typeof window !== "undefined" && /tab=(people|group)/.exec(window.location.hash || "")?.[1]) || null;
  const [exploreTab, setExploreTab] = useState(hashTab || t.startTab || "people");
  const [peopleIdx, setPeopleIdx] = useState(0);
  const [groupIdx, setGroupIdx] = useState(0);
  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const [meMode, setMeMode] = useState("profile");

  useEffect(() => {
    setExploreTab(t.startTab || "people");
  }, [t.startTab]);

  const currentUser = window.SOULMATE_DATA.CURRENT_USER;

  // Sphere is the only theme; bone background is provided by the sphere style.
  const auraBg = (
    <div style={{
      position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
      background: SPHERE_BG,
    }} />
  );

  const screenComp = (() => {
    switch (screen) {
      case "group":
        return <GroupLobbyPage accent={accent} currentUser={currentUser} onNavigate={setScreen} setActiveGroupIdx={setActiveGroupIdx} />;
      case "me":
        return <MePage accent={accent} currentUser={currentUser} onNavigate={setScreen} mode={meMode} setMode={setMeMode} />;
      case "chat":
        return <GroupChatScreenSphere accent={accent} onBack={() => setScreen("group")} activeGroupIdx={activeGroupIdx} />;
      default:
        return (
          <SphereExplorePage
            tab={exploreTab}
            setTab={setExploreTab}
            peopleIdx={peopleIdx}
            setPeopleIdx={setPeopleIdx}
            groupIdx={groupIdx}
            setGroupIdx={setGroupIdx}
            accent={accent}
            onNavigate={setScreen}
            currentUser={currentUser}
            matchStyle={t.matchStyle || "weight"}
            setActiveGroupIdx={setActiveGroupIdx}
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
        <TweakSection label="Accent">
          <TweakColor
            label="Highlight"
            value={t.accent}
            onChange={(v) => setTweak("accent", v)}
            options={ACCENT_OPTIONS}
          />
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", lineHeight: 1.5, padding: "0 2px" }}>
            Powers the "AI" badge and like button.
          </div>
        </TweakSection>

        <TweakSection label="Quick jump">
          <TweakRadio
            label="Explore tab"
            value={t.startTab}
            onChange={(v) => setTweak("startTab", v)}
            options={[
              { value: "people", label: "People" },
              { value: "group",  label: "Circles" },
            ]}
          />
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <TweakButton label="Explore" onClick={() => setScreen("explore")} />
            <TweakButton label="Circle lobby" onClick={() => setScreen("group")} />
            <TweakButton label="Chat" onClick={() => setScreen("chat")} />
            <TweakButton label="Me · profile" onClick={() => { setScreen("me"); setMeMode("profile"); }} />
            <TweakButton label="Me · upload"  onClick={() => { setScreen("me"); setMeMode("upload"); }} />
          </div>
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById("stage"));
root.render(<App />);
