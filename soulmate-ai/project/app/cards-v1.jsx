// v1 cards — full-bleed photo card with frosted-glass overlays + fused cluster.
// Wrapped in IIFE.
(function () {
  // Reusable frosted-glass pill — translucent white + backdrop blur.
  // Use over photos for chips/tags/badges so the photo subtly shows through.
  const frostedStyle = (extra = {}) => ({
    background: "rgba(255, 255, 255, 0.22)",
    backdropFilter: "blur(18px) saturate(180%)",
    WebkitBackdropFilter: "blur(18px) saturate(180%)",
    border: "1px solid rgba(255, 255, 255, 0.28)",
    color: "#fff",
    borderRadius: 999,
    ...extra,
  });

  function FrostedTag({ label, shared, accent }) {
    // Shared tags get an accent-tinted frost; unshared stay neutral white.
    if (shared) {
      return (
        <span style={{
          padding: "6px 12px",
          fontSize: 11.5, fontWeight: 700,
          letterSpacing: "-0.005em", textTransform: "lowercase",
          whiteSpace: "nowrap",
          background: `${accent}66`,
          backdropFilter: "blur(18px) saturate(180%)",
          WebkitBackdropFilter: "blur(18px) saturate(180%)",
          border: `1px solid ${accent}99`,
          color: "#fff",
          borderRadius: 999,
          display: "inline-flex", alignItems: "center",
        }}>
          {label}
        </span>
      );
    }
    return (
      <span style={{
        padding: "6px 12px",
        fontSize: 11.5, fontWeight: 600,
        letterSpacing: "-0.005em", textTransform: "lowercase",
        whiteSpace: "nowrap",
        ...frostedStyle(),
        display: "inline-flex", alignItems: "center",
      }}>
        {label}
      </span>
    );
  }

  function PeopleCard({ person, currentUserTags, onPass, onLike, onConnect, blobSeed, accent }) {
    const sharedCount = currentUserTags.filter(t => person.tags.includes(t)).length;
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
      }}>
        {/* full-bleed photo card with frosted overlays */}
        <div style={{
          position: "relative",
          margin: "10px 44px 6px",
          flex: "1 1 auto",
          minHeight: 0,
        }}>
          {/* stacked peek cards behind — fan out with rotation + offset */}
          <div style={{
            position: "absolute", inset: 0,
            borderRadius: 32,
            background: person.palette.tint,
            transform: "rotate(-9deg) translate(-14px, 14px)",
            opacity: 0.30,
            boxShadow: "0 8px 18px rgba(15,50,80,0.08)",
          }} />
          <div style={{
            position: "absolute", inset: 0,
            borderRadius: 32,
            background: person.palette.tint,
            transform: "rotate(-5deg) translate(-8px, 8px)",
            opacity: 0.55,
            boxShadow: "0 10px 22px rgba(15,50,80,0.10)",
          }} />
          <div style={{
            position: "absolute", inset: 0,
            borderRadius: 32,
            background: person.palette.tint,
            transform: "rotate(5deg) translate(10px, 4px)",
            opacity: 0.45,
            boxShadow: "0 10px 22px rgba(15,50,80,0.10)",
          }} />

          {/* main photo card */}
          <div style={{
            position: "absolute", inset: 0,
            borderRadius: 32,
            overflow: "hidden",
            transform: "rotate(1deg)",
            background: "#E6EEF5",
            boxShadow: "0 18px 36px rgba(15,50,80,0.20)",
          }}>
            <img src={person.face} alt={person.name} draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 22%" }} />

            {/* dark gradient at bottom for text legibility */}
            <div style={{
              position: "absolute", inset: 0,
              background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.32) 78%, rgba(0,0,0,0.55) 100%)",
              pointerEvents: "none",
            }} />

            {/* top-left vibes-match chip */}
            <div style={{
              position: "absolute", top: 14, left: 14,
              ...frostedStyle({
                padding: "6px 12px 6px 7px",
                fontSize: 11.5, fontWeight: 700,
              }),
              display: "flex", alignItems: "center", gap: 6,
            }}>
              <span style={{
                width: 18, height: 18, borderRadius: "50%",
                background: accent, color: "#fff",
                display: "inline-flex", alignItems: "center", justifyContent: "center",
              }}>
                <Icons.Heart style={{ width: 10, height: 10 }} />
              </span>
              {sharedCount} vibes match
            </div>

            {/* top-right age chip */}
            <div style={{
              position: "absolute", top: 14, right: 14,
              ...frostedStyle({
                padding: "5px 12px",
                fontSize: 12.5, fontWeight: 700,
              }),
            }}>
              {person.age}
            </div>

            {/* bottom content stack */}
            <div style={{
              position: "absolute", bottom: 16, left: 16, right: 16,
              display: "flex", flexDirection: "column", gap: 10,
            }}>
              {/* city pill */}
              <div style={{
                alignSelf: "flex-start",
                ...frostedStyle({
                  padding: "6px 12px 6px 9px",
                  fontSize: 11.5, fontWeight: 700,
                }),
                display: "inline-flex", alignItems: "center", gap: 5,
              }}>
                <Icons.Pin style={{ width: 11, height: 11 }} />
                {person.city}
              </div>

              {/* huge name with age superscript */}
              <div style={{
                display: "flex", alignItems: "flex-start", gap: 6,
                color: "#fff",
                textShadow: "0 2px 14px rgba(0,0,0,0.28)",
                lineHeight: 0.9,
              }}>
                <h2 style={{
                  margin: 0,
                  fontFamily: "'Inter', sans-serif",
                  fontSize: 52, fontWeight: 800,
                  letterSpacing: "-0.04em",
                  lineHeight: 0.9,
                }}>
                  {person.name}
                </h2>
                <span style={{
                  fontSize: 16, fontWeight: 700,
                  opacity: 0.95,
                  marginTop: 4,
                  letterSpacing: "-0.01em",
                }}>
                  {person.age}
                </span>
              </div>

              {/* blurb */}
              <p style={{
                margin: 0,
                fontSize: 12.5, lineHeight: 1.45, color: "#fff",
                opacity: 0.95,
                textShadow: "0 1px 6px rgba(0,0,0,0.30)",
                display: "-webkit-box",
                WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
              }}>
                {person.blurb}
              </p>

              {/* frosted tag row */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 2 }}>
                {person.tags.slice(0, 4).map((t) => {
                  const shared = currentUserTags.includes(t);
                  return <FrostedTag key={t} label={SOULMATE_DATA.TAG_LABEL[t] || t} shared={shared} accent={accent} />;
                })}
              </div>
            </div>
          </div>
        </div>

        {/* action buttons */}
        <div style={{
          padding: "14px 22px 12px",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 18,
          flexShrink: 0,
        }}>
          <CircleButton size={54} onClick={onPass} bg="#fff" color={COLORS.ink2}>
            <Icons.Close style={{ width: 18, height: 18 }} />
          </CircleButton>
          <CircleButton size={68} onClick={onLike} bg={accent} color="#fff"
            shadow={`0 12px 24px ${accent}55`}>
            <Icons.Heart style={{ width: 26, height: 26 }} />
          </CircleButton>
          <CircleButton size={54} onClick={onConnect} bg="#FFD541" color={COLORS.ink}>
            <Icons.Spark style={{ width: 18, height: 18 }} />
          </CircleButton>
        </div>
      </div>
    );
  }

  // v1 GroupCard — pinkish card, 4 round ringed portraits clustered, big
  // bold sans title (matches PeopleCard), scene subtitle, "3 active" pill
  // top-right, dark "→ Join now" pill bottom-right.

  function CircleCluster({ members }) {
    const top4 = members.slice(0, 4);
    // hand-tuned circle layout — overlapping bubbles, ringed in white.
    const layout = [
      { top: "0%",   left: "8%",  size: "52%", z: 2 },
      { top: "4%",   left: "60%", size: "38%", z: 1 },
      { top: "48%",  left: "2%",  size: "42%", z: 3 },
      { top: "42%",  left: "40%", size: "56%", z: 4 },
    ];
    return (
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        {top4.map((m, i) => {
          const p = layout[i];
          return (
            <div key={m.id} style={{
              position: "absolute",
              top: p.top, left: p.left,
              width: p.size, aspectRatio: "1 / 1",
              borderRadius: "50%",
              overflow: "hidden",
              zIndex: p.z,
              boxShadow:
                "0 0 0 5px rgba(255,255,255,0.55), 0 14px 26px rgba(15,40,60,0.10)",
              background: "#E6EEF5",
            }}>
              <img src={m.face} alt={m.name} draggable={false}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 28%" }} />
            </div>
          );
        })}
      </div>
    );
  }

  function GroupCard({ group, onJoin, accent }) {
    const theme = window.useTheme ? window.useTheme() : "default";
    const cardBg = theme === "frosted"
      ? {
          background: "rgba(255, 255, 255, 0.32)",
          backdropFilter: "blur(22px) saturate(180%)",
          WebkitBackdropFilter: "blur(22px) saturate(180%)",
          border: "1px solid rgba(255, 255, 255, 0.42)",
        }
      : {
          background: group.palette.card,
          border: "none",
        };
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
      }}>
        {/* card */}
        <div style={{
          position: "relative",
          margin: "0 22px",
          borderRadius: 32,
          ...cardBg,
          flex: "1 1 auto",
          minHeight: 0,
          overflow: "hidden",
          boxShadow: "0 18px 36px rgba(15, 50, 80, 0.14)",
        }}>
          {/* active chip top-right */}
          <div style={{
            position: "absolute", top: 14, right: 14, zIndex: 2,
            ...(theme === "frosted"
              ? {
                  background: "rgba(255,255,255,0.45)",
                  backdropFilter: "blur(16px) saturate(180%)",
                  WebkitBackdropFilter: "blur(16px) saturate(180%)",
                  border: "1px solid rgba(255,255,255,0.55)",
                }
              : { background: "#fff", border: "none", boxShadow: "0 4px 10px rgba(15,40,60,0.08)" }),
            borderRadius: 999,
            padding: "6px 14px 6px 8px",
            fontSize: 12, fontWeight: 700,
            fontFamily: "'Inter', sans-serif",
            letterSpacing: "-0.01em",
            color: COLORS.ink,
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <span style={{
              width: 10, height: 10, borderRadius: "50%",
              background: "#5EC58A",
              animation: "pulse-dot 1.6s ease-in-out infinite",
            }} />
            {group.activeCount} active
          </div>

          {/* circular cluster */}
          <div style={{
            position: "absolute",
            top: "8%", left: "6%", right: "6%",
            height: "62%",
          }}>
            <CircleCluster members={group.members} />
          </div>

          {/* bottom info row — title/subtitle on left, dark Join pill on right */}
          <div style={{
            position: "absolute", bottom: 20, left: 24, right: 18,
            display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12,
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 26, fontWeight: 800,
                letterSpacing: "-0.035em",
                color: COLORS.ink,
                lineHeight: 1.05,
              }}>
                {group.title}
              </div>
              <div style={{
                marginTop: 8,
                fontFamily: "'Inter', sans-serif",
                fontSize: 13, fontWeight: 500,
                color: COLORS.ink3,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {group.scene}
              </div>
            </div>
            <button onClick={onJoin} style={{
              background: COLORS.ink,
              color: "#fff",
              border: "none",
              borderRadius: 999,
              padding: "12px 18px",
              fontSize: 13, fontWeight: 700,
              fontFamily: "'Inter', sans-serif",
              letterSpacing: "-0.01em",
              cursor: "pointer",
              boxShadow: "0 6px 14px rgba(15,40,60,0.22)",
              display: "flex", alignItems: "center", gap: 8,
              flexShrink: 0,
            }}>
              <Icons.Arrow style={{ width: 14, height: 14 }} />
              Join now
            </button>
          </div>
        </div>

        {/* tags row below card */}
        <div style={{ padding: "12px 22px 0", flexShrink: 0 }}>
          <div style={{
            fontSize: 12, color: COLORS.ink3,
            fontWeight: 600,
            marginBottom: 8,
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <Icons.Clock style={{ width: 12, height: 12 }} />
            {group.countdown} · {group.vibe}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {group.sharedTags.map((t) => (
              <Tag key={t} label={SOULMATE_DATA.TAG_LABEL[t] || t} shared accent={accent} />
            ))}
          </div>
        </div>

        <div style={{ padding: "10px 0", flexShrink: 0 }} />
      </div>
    );
  }

  window.SOULMATE_CARDS = window.SOULMATE_CARDS || {};
  window.SOULMATE_CARDS.v1 = { PeopleCard, GroupCard };
})();
