// Group page — Sphere aesthetic.
// Shows the list of circles the user has joined. Tap a card → enters that
// circle's chat (which displays the countdown card at the top).

function GroupLobbyPage({ accent, currentUser, onNavigate, setActiveGroupIdx }) {
  const groups = window.SOULMATE_DATA.GROUPS;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <SphereHeader
        avatarSrc={currentUser.face}
        accent={accent}
        onAvatarClick={() => onNavigate("me")} />
      

      <div style={{ padding: "4px 22px 12px", flexShrink: 0 }}>
        <div style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 11, fontWeight: 700,
          letterSpacing: "0.10em",
          color: SPHERE_INK2,
          textTransform: "uppercase",
          marginBottom: 6
        }}>
          your circles · {groups.length} joined
        </div>
        <div style={{
          fontFamily: "'Fraunces', serif",
          fontWeight: 800,
          fontStyle: "italic",
          fontSize: 30,
          lineHeight: 1.02,
          color: SPHERE_INK,
          letterSpacing: "-0.03em"
        }}>
          waiting rooms.
        </div>
      </div>

      <div style={{
        flex: 1, padding: "0 22px 16px",
        overflowY: "auto", overscrollBehavior: "contain",
        display: "flex", flexDirection: "column", gap: 12
      }}>
        {groups.map((g, i) =>
        <CircleListCard
          key={g.id}
          group={g}
          colorSeed={i}
          onOpen={() => {
            setActiveGroupIdx && setActiveGroupIdx(i);
            onNavigate("chat");
          }} />

        )}
      </div>
    </div>);

}

// Compact list card for a joined circle. Shows venue, countdown chip,
// 4 member portraits and unread/active hint.
function CircleListCard({ group, onOpen }) {
  // Same per-group color used by the explore card — so once you join, the
  // chip on your joined-list card matches the one you saw before joining.
  const accentSwatch = window.groupAccent(group);

  return (
    <button onClick={onOpen} style={{
      width: "100%",
      background: "#FBF6EC",
      borderRadius: 22,
      padding: "16px 18px 18px",
      border: "none",
      cursor: "pointer",
      textAlign: "left",
      display: "flex", flexDirection: "column", gap: 12
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "inline-flex", marginBottom: 6 }}>
            <span style={{
              fontFamily: "'Fraunces', serif",
              fontStyle: "italic",
              fontWeight: 600,
              fontSize: 12,
              color: accentSwatch.ink,
              background: accentSwatch.bg,
              padding: "3px 11px",
              borderRadius: 999
            }}>
              {group.countdown}
            </span>
          </div>
          <div style={{


            fontStyle: "normal",
            fontSize: 22,
            lineHeight: 1.05,
            color: SPHERE_INK,
            letterSpacing: "-0.03em", fontFamily: "Fraunces", fontWeight: "500"
          }}>
            {group.title}.
          </div>
          <div style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 12.5, fontWeight: 500,
            color: SPHERE_INK2,
            marginTop: 4,
            display: "flex", alignItems: "center", gap: 5
          }}>
            <Icons.Pin style={{ width: 11, height: 11 }} />
            {group.scene}
          </div>
        </div>
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: SPHERE_INK,
          color: "#FBF6EC",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0
        }}>
          <Icons.Arrow style={{ width: 14, height: 14 }} />
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex" }}>
          {group.members.slice(0, 4).map((m, i) => {
            const colors = ["kiwi", "pink", "marigold", "lilac"];
            const c = SPHERE_PALETTE[colors[i % colors.length]];
            return (
              <div key={m.id} style={{
                width: 34, height: 34,
                borderRadius: SPHERE_SHAPES[i % SPHERE_SHAPES.length],
                overflow: "hidden",
                background: c.bg,
                marginLeft: i === 0 ? 0 : -8,
                border: `2px solid #FBF6EC`
              }}>
                <img src={m.face} alt={m.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>);

          })}
          {group.members.length > 4 &&
          <div style={{
            width: 34, height: 34, borderRadius: "50%",
            background: SPHERE_BG,
            color: SPHERE_INK,
            fontFamily: "'Inter', sans-serif",
            fontWeight: 700, fontSize: 11,
            display: "flex", alignItems: "center", justifyContent: "center",
            marginLeft: -8,
            border: `2px solid #FBF6EC`
          }}>
              +{group.members.length - 4}
            </div>
          }
        </div>
        <div style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 11.5, fontWeight: 600,
          color: SPHERE_INK2,
          display: "flex", alignItems: "center", gap: 5
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5BA672" }} />
          {group.activeCount} active
        </div>
      </div>
    </button>);

}

// Group chat — sphere aesthetic. Countdown card sits above the messages so
// every conversation is framed by the upcoming meetup.
function GroupChatScreenSphere({ accent, onBack, activeGroupIdx = 0 }) {
  const group = window.SOULMATE_DATA.GROUPS[activeGroupIdx % window.SOULMATE_DATA.GROUPS.length];
  const [timeLeft, setTimeLeft] = React.useState({ d: 1, h: 14, m: 22, s: 38 });

  React.useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft((t) => {
        let s = t.s - 1,m = t.m,h = t.h,d = t.d;
        if (s < 0) {s = 59;m -= 1;}
        if (m < 0) {m = 59;h -= 1;}
        if (h < 0) {h = 23;d -= 1;}
        if (d < 0) return t;
        return { d, h, m, s };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const messages = [
  { who: "Maren", side: "left", text: "ok who's bringing the book recs", t: "9:14" },
  { who: "Theo", side: "left", text: "i have a Calvino. and a flask.", t: "9:15" },
  { who: "You", side: "right", text: "we're going to be the loudest table there", t: "9:16" },
  { who: "Noor", side: "left", text: "as we should 🌙", t: "9:17" }];


  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      {/* Header — back + title */}
      <div style={{
        padding: "10px 20px 10px",
        flexShrink: 0,
        display: "flex", alignItems: "center", gap: 12
      }}>
        <button onClick={onBack} style={{
          width: 42, height: 42, borderRadius: 13,
          background: "transparent",
          border: `1.5px solid ${SPHERE_INK}`,
          color: SPHERE_INK,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", padding: 0, flexShrink: 0
        }}>
          <Icons.Close style={{ width: 14, height: 14 }} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 800,
            fontStyle: "italic",
            fontSize: 19,
            lineHeight: 1.05,
            color: SPHERE_INK,
            letterSpacing: "-0.02em",
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
          }}>
            {group.title}.
          </div>
          <div style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 11,
            fontWeight: 600,
            color: SPHERE_INK2,
            marginTop: 2,
            display: "flex", alignItems: "center", gap: 5
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#5BA672" }} />
            {group.activeCount} active
          </div>
        </div>
        <div style={{ display: "flex" }}>
          {group.members.slice(0, 3).map((m, i) => {
            const c = SPHERE_PALETTE[["kiwi", "pink", "marigold"][i]];
            return (
              <div key={m.id} style={{
                width: 30, height: 30,
                borderRadius: SPHERE_SHAPES[i % SPHERE_SHAPES.length],
                overflow: "hidden",
                background: c.bg,
                marginLeft: i === 0 ? 0 : -8,
                border: `2px solid ${SPHERE_BG}`
              }}>
                <img src={m.face} alt={m.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>);

          })}
        </div>
      </div>

      {/* Countdown card at top of chat */}
      <div style={{ padding: "0 18px 10px", flexShrink: 0 }}>
        <SphereCountdownCard group={group} timeLeft={timeLeft} compact />
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        padding: "8px 20px",
        overflowY: "auto",
        display: "flex", flexDirection: "column", gap: 10
      }}>
        {messages.map((m, i) => {
          const isMe = m.side === "right";
          return (
            <div key={i} style={{
              display: "flex",
              justifyContent: isMe ? "flex-end" : "flex-start"
            }}>
              <div style={{
                maxWidth: "78%",
                padding: "10px 14px",
                borderRadius: isMe ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                background: isMe ? SPHERE_INK : "#FBF6EC",
                color: isMe ? "#FBF6EC" : SPHERE_INK
              }}>
                {!isMe &&
                <div style={{
                  fontFamily: "'Fraunces', serif",
                  fontStyle: "italic",
                  fontWeight: 600,
                  fontSize: 11,
                  color: SPHERE_INK2,
                  marginBottom: 2
                }}>
                    {m.who}
                  </div>
                }
                <span style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 14,
                  lineHeight: 1.4,
                  fontWeight: 500,
                  letterSpacing: "-0.005em"
                }}>
                  {m.text}
                </span>
              </div>
            </div>);

        })}
        <div style={{
          textAlign: "center",
          fontFamily: "'Fraunces', serif",
          fontStyle: "italic",
          fontSize: 12,
          letterSpacing: "-0.005em",
          color: SPHERE_INK2,
          padding: "8px 0"
        }}>
          ── circle disbands after the meetup ──
        </div>
      </div>

      <div style={{ padding: "8px 18px 14px", flexShrink: 0 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "8px 8px 8px 16px",
          borderRadius: 999,
          background: "#FBF6EC",
          border: `1.5px solid ${SPHERE_INK}`
        }}>
          <input type="text" placeholder="say something"
          style={{
            flex: 1, background: "transparent", border: "none", outline: "none",
            color: SPHERE_INK, fontSize: 14,
            fontFamily: "'Inter', sans-serif"
          }} />
          <button style={{
            width: 36, height: 36, borderRadius: "50%",
            background: SPHERE_INK,
            border: "none", color: "#FBF6EC",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", padding: 0
          }}>
            <Icons.Arrow style={{ width: 14, height: 14 }} />
          </button>
        </div>
      </div>
    </div>);

}

// Countdown card — venue + days/hrs/min/sec grid. Compact variant trims size.
function SphereCountdownCard({ group, timeLeft, compact }) {
  const accentSwatch = window.groupAccent(group);
  return (
    <div style={{
      background: "#FBF6EC",
      borderRadius: compact ? 18 : 20,
      padding: compact ? "12px 14px 14px" : "16px 18px 18px"
    }}>
      <div style={{ display: "inline-flex", marginBottom: compact ? 6 : 10 }}>
        <span style={{
          fontFamily: "'Fraunces', serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 12,
          color: accentSwatch.ink,
          background: accentSwatch.bg,
          padding: "3px 11px",
          borderRadius: 999
        }}>
          {group.countdown}
        </span>
      </div>

      {!compact &&
      <>
          <div style={{
          fontFamily: "'Fraunces', serif",
          fontWeight: 800,
          fontSize: 22,
          lineHeight: 1.1,
          color: SPHERE_INK,
          letterSpacing: "-0.03em"
        }}>
            {group.scene}
          </div>
          <div style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 12.5,
          fontWeight: 500,
          color: SPHERE_INK2,
          marginTop: 4,
          marginBottom: 14,
          display: "flex", alignItems: "center", gap: 5
        }}>
            <Icons.Pin style={{ width: 12, height: 12 }} />
            {group.sceneNeighborhood}
          </div>
        </>
      }

      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 10.5,
        fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2,
        textTransform: "uppercase",
        marginBottom: 6
      }}>
        meeting in · {group.scene}
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        {[
        { v: timeLeft.d, l: "DAYS" },
        { v: timeLeft.h, l: "HRS" },
        { v: timeLeft.m, l: "MIN" },
        { v: timeLeft.s, l: "SEC" }].
        map((t, i) =>
        <div key={i} style={{
          flex: 1,
          background: SPHERE_BG,
          borderRadius: 12,
          padding: compact ? "8px 4px 6px" : "10px 4px 8px",
          textAlign: "center"
        }}>
            <div style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 800,
            fontSize: compact ? 18 : 22,
            lineHeight: 1,
            color: SPHERE_INK,
            letterSpacing: "-0.03em"
          }}>
              {String(t.v).padStart(2, "0")}
            </div>
            <div style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: "0.10em",
            color: SPHERE_INK2,
            marginTop: 3
          }}>
              {t.l}
            </div>
          </div>
        )}
      </div>
    </div>);

}

Object.assign(window, {
  GroupLobbyPage, CircleListCard,
  GroupChatScreenSphere, SphereCountdownCard
});