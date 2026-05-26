// Group lobby — flat, light "前厅" where the joined group waits for IRL meetup.

function GroupLobbyPage({ accent, currentUser, onNavigate }) {
  const group = window.SOULMATE_DATA.GROUPS[0];
  const [timeLeft, setTimeLeft] = React.useState({ d: 1, h: 14, m: 22, s: 38 });

  React.useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft((t) => {
        let s = t.s - 1, m = t.m, h = t.h, d = t.d;
        if (s < 0) { s = 59; m -= 1; }
        if (m < 0) { m = 59; h -= 1; }
        if (h < 0) { h = 23; d -= 1; }
        if (d < 0) return t;
        return { d, h, m, s };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <AppHeader
        avatarSrc={currentUser.face}
        accent={accent}
        notifCount={2}
        onAvatarClick={() => onNavigate("me")}
        onBellClick={() => {}}
      />

      <div style={{ padding: "0 22px 14px", flexShrink: 0 }}>
        <div style={{
          fontSize: 11, fontWeight: 700,
          letterSpacing: "0.06em",
          color: accent,
          textTransform: "uppercase",
          marginBottom: 6,
        }}>
          Your group · waiting room
        </div>
        <h1 style={{
          margin: 0,
          fontFamily: "'Inter', sans-serif",
          fontSize: 28, fontWeight: 800,
          letterSpacing: "-0.035em",
          color: COLORS.ink,
          lineHeight: 1.05,
        }}>
          {group.title}
        </h1>
      </div>

      <div style={{ flex: 1, padding: "0 16px 16px", overflowY: "auto", overscrollBehavior: "contain" }}>
        <MemberRing members={group.members} accent={accent} activeCount={group.activeCount} />
        <InvitationCard group={group} accent={accent} timeLeft={timeLeft} />

        <SectionLabel>What you share</SectionLabel>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "0 6px 16px" }}>
          {group.sharedTags.map((t) => (
            <Tag key={t} label={SOULMATE_DATA.TAG_LABEL[t] || t} shared accent={accent} />
          ))}
        </div>

        <button onClick={() => onNavigate("chat")} style={{
          width: "100%",
          padding: "16px",
          borderRadius: 22,
          border: "none",
          cursor: "pointer",
          background: COLORS.ink,
          color: "#fff",
          fontWeight: 700,
          fontSize: 15,
          fontFamily: "'Inter', sans-serif",
          boxShadow: "0 10px 22px rgba(15,50,80,0.18)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          marginBottom: 10,
        }}>
          Start group chat
          <Icons.Arrow style={{ width: 16, height: 16 }} />
        </button>

        <button onClick={() => onNavigate("explore")} style={{
          width: "100%",
          padding: "13px",
          borderRadius: 18,
          background: "#fff",
          border: "none",
          color: COLORS.ink2,
          fontWeight: 600, fontSize: 13.5,
          cursor: "pointer",
          fontFamily: "'Inter', sans-serif",
          boxShadow: "0 4px 10px rgba(15,50,80,0.06)",
        }}>
          Keep browsing
        </button>
      </div>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 700,
      letterSpacing: "0.06em",
      color: COLORS.ink3,
      textTransform: "uppercase",
      padding: "0 6px",
      marginTop: 8, marginBottom: 10,
    }}>
      {children}
    </div>
  );
}

// Horizontal scrolling member portraits — rounded square cards, status dot.
function MemberRing({ members, accent, activeCount }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{
        display: "flex", gap: 12, padding: "8px 6px",
        overflowX: "auto", overscrollBehavior: "contain",
        scrollbarWidth: "none",
      }}>
        {members.map((m, i) => (
          <div key={m.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flexShrink: 0 }}>
            <div style={{
              position: "relative",
              width: 60, height: 60,
              borderRadius: 18,
              overflow: "hidden",
              boxShadow: "0 6px 14px rgba(15,50,80,0.10)",
            }}>
              <img src={m.face} alt={m.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} draggable={false} />
              {i < activeCount && (
                <span style={{
                  position: "absolute", bottom: -3, right: -3,
                  width: 14, height: 14, borderRadius: "50%",
                  background: "#37C879",
                  border: "2.5px solid #fff",
                }} />
              )}
            </div>
            <span style={{
              fontSize: 11, fontWeight: 600,
              color: i < activeCount ? COLORS.ink : COLORS.ink3,
              letterSpacing: "-0.005em",
            }}>
              {m.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Invitation card — solid white card, colored accent strip on top.
function InvitationCard({ group, accent, timeLeft }) {
  return (
    <div style={{
      position: "relative",
      borderRadius: 24,
      marginBottom: 18,
      background: "#fff",
      overflow: "hidden",
      boxShadow: "0 14px 30px rgba(15,50,80,0.10), 0 2px 6px rgba(15,50,80,0.05)",
    }}>
      {/* color band */}
      <div style={{
        height: 70,
        background: accent,
        position: "relative",
        overflow: "hidden",
      }}>
        {/* a few playful flat circles */}
        <div style={{ position: "absolute", top: -14, left: 18, width: 50, height: 50, borderRadius: "50%", background: "rgba(255,255,255,0.25)" }} />
        <div style={{ position: "absolute", top: 26, left: 70, width: 22, height: 22, borderRadius: "50%", background: "#FFD541" }} />
        <div style={{ position: "absolute", top: -18, right: 28, width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.18)" }} />
        <div style={{ position: "absolute", top: 16, right: 14, color: "#fff", fontSize: 11, fontWeight: 800, letterSpacing: "0.10em", textTransform: "uppercase" }}>
          The Invitation
        </div>
      </div>

      <div style={{ padding: "18px 22px 20px" }}>
        <h3 style={{
          margin: "0 0 4px",
          fontFamily: "'Inter', sans-serif",
          fontSize: 22, fontWeight: 800,
          color: COLORS.ink,
          letterSpacing: "-0.025em",
          lineHeight: 1.15,
        }}>
          {group.scene}
        </h3>
        <div style={{
          fontSize: 12.5, color: COLORS.ink2,
          display: "flex", alignItems: "center", gap: 6,
          marginBottom: 16,
          fontWeight: 500,
        }}>
          <Icons.Pin style={{ width: 12, height: 12, color: COLORS.ink3 }} />
          {group.sceneNeighborhood}
        </div>

        <div style={{
          fontSize: 11, fontWeight: 700,
          letterSpacing: "0.10em",
          color: COLORS.ink3, textTransform: "uppercase",
          marginBottom: 10,
        }}>
          Meeting in
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
          {[
            { v: timeLeft.d, l: "DAYS" },
            { v: timeLeft.h, l: "HRS" },
            { v: timeLeft.m, l: "MIN" },
            { v: timeLeft.s, l: "SEC" },
          ].map((t, i) => (
            <div key={i} style={{
              flex: 1,
              background: "#F5F8FB",
              borderRadius: 14,
              padding: "12px 4px 10px",
              textAlign: "center",
            }}>
              <div style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 24, fontWeight: 800,
                color: COLORS.ink,
                letterSpacing: "-0.025em",
                lineHeight: 1,
              }}>
                {String(t.v).padStart(2, "0")}
              </div>
              <div style={{
                fontSize: 9, letterSpacing: "0.12em",
                color: COLORS.ink3, fontWeight: 700,
                marginTop: 5,
              }}>
                {t.l}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { GroupLobbyPage, MemberRing, InvitationCard, SectionLabel });
