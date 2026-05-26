// Explore page — flat, playful light theme.
// People & Group cards use a pastel gradient card with blob-clipped photos inside.

function AppHeader({ avatarSrc, accent, onAvatarClick, onBellClick, notifCount, showSearch = true }) {
  const theme = useTheme();
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 20px 8px",
      flexShrink: 0,
    }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <h1 style={{
          margin: 0,
          fontFamily: "'Inter', sans-serif",
          fontSize: 28,
          fontWeight: 800,
          letterSpacing: "-0.035em",
          color: COLORS.ink,
        }}>
          soulmate
        </h1>
        <span style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: "0.14em",
          color: "#fff",
          textTransform: "uppercase",
          padding: "3px 7px",
          borderRadius: 6,
          background: accent,
          alignSelf: "center",
          marginLeft: 2,
        }}>
          ai
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {showSearch && (
          <button onClick={onBellClick} style={{
            width: 40, height: 40, borderRadius: "50%",
            ...surface(theme),
            color: COLORS.ink,
            display: "flex", alignItems: "center", justifyContent: "center",
            position: "relative",
            cursor: "pointer",
          }}>
            <Icons.Search style={{ width: 18, height: 18 }} />
          </button>
        )}
        <button onClick={onAvatarClick} style={{
          width: 40, height: 40, borderRadius: "50%",
          overflow: "hidden",
          border: "2px solid #fff",
          padding: 0, background: "transparent",
          cursor: "pointer",
          boxShadow: COLORS.shadowCard,
        }}>
          <img src={avatarSrc} alt="me" style={{ width: "100%", height: "100%", objectFit: "cover" }} draggable={false} />
        </button>
      </div>
    </div>
  );
}

function TabSwitcher({ value, onChange, accent }) {
  const theme = useTheme();
  const tabs = [
    { id: "people", label: "People" },
    { id: "group", label: "Group" },
  ];
  return (
    <div style={{ padding: "4px 20px 14px", flexShrink: 0 }}>
      <div style={{
        display: "flex",
        ...(theme === "frosted"
          ? surface(theme)
          : { background: "rgba(15, 30, 50, 0.05)", border: "none", boxShadow: "none" }),
        borderRadius: 999,
        padding: 4,
        position: "relative",
      }}>
        <div style={{
          position: "absolute",
          top: 4, bottom: 4,
          left: value === "people" ? 4 : "calc(50% + 0px)",
          right: value === "people" ? "calc(50% + 0px)" : 4,
          borderRadius: 999,
          background: COLORS.ink,
          transition: "left 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), right 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }} />
        {tabs.map((t) => (
          <button key={t.id} onClick={() => onChange(t.id)} style={{
            flex: 1, padding: "10px 0",
            border: "none", background: "transparent",
            cursor: "pointer",
            position: "relative", zIndex: 1,
            color: value === t.id ? "#fff" : COLORS.ink2,
            fontWeight: 700, fontSize: 14,
            letterSpacing: "-0.01em",
            fontFamily: "'Inter', sans-serif",
            transition: "color 0.2s",
          }}>
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// A blob-clipped photo. seed varies the asymmetric border-radius.
const BLOB_RADII = [
  "42% 58% 56% 44% / 50% 44% 56% 50%",
  "60% 40% 38% 62% / 44% 60% 40% 56%",
  "38% 62% 64% 36% / 56% 38% 62% 44%",
  "55% 45% 42% 58% / 38% 62% 38% 62%",
  "48% 52% 60% 40% / 60% 44% 56% 40%",
  "62% 38% 46% 54% / 36% 54% 46% 64%",
];

function BlobPhoto({ src, alt, width, height, seed = 0, ring = true, ringSize = 6, style }) {
  const radius = BLOB_RADII[seed % BLOB_RADII.length];
  // outer ring = soft white translucent buffer; inner shadow = subtle depth
  const ringShadow = ring
    ? `0 0 0 ${ringSize}px rgba(255,255,255,0.45), 0 14px 26px rgba(15,40,60,0.10)`
    : "0 14px 26px rgba(15,40,60,0.10)";
  return (
    <div style={{
      width, height,
      borderRadius: radius,
      overflow: "hidden",
      boxShadow: ringShadow,
      background: "#E6EEF5",
      ...style,
    }}>
      {src
        ? <img src={src} alt={alt} draggable={false}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 28%" }} />
        : <div style={{
            width: "100%", height: "100%",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "rgba(0,0,0,0.2)",
          }}>
            <Icons.User style={{ width: 56, height: 56 }} />
          </div>}
    </div>
  );
}

// People card — pastel gradient card with a blob-clipped portrait; bottom title + Follow pill.
function PeopleCard({ person, currentUserTags, onPass, onLike, onConnect, blobSeed, accent }) {
  const sharedCount = currentUserTags.filter(t => person.tags.includes(t)).length;

  return (
    <div style={{
      flex: 1,
      display: "flex", flexDirection: "column",
      minHeight: 0,
    }}>
      {/* big gradient card */}
      <div style={{
        position: "relative",
        margin: "0 22px",
        borderRadius: 32,
        background: person.palette.card,
        flex: "1 1 auto",
        minHeight: 0,
        overflow: "hidden",
        boxShadow: "0 18px 36px rgba(15, 50, 80, 0.14)",
      }}>
        {/* shared badge top-left */}
        <div style={{
          position: "absolute", top: 14, left: 14, zIndex: 2,
          background: "#fff",
          color: COLORS.ink,
          borderRadius: 999,
          padding: "6px 11px 6px 7px",
          fontSize: 11, fontWeight: 700,
          display: "flex", alignItems: "center", gap: 6,
          boxShadow: "0 4px 10px rgba(15,50,80,0.10)",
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

        {/* age top-right */}
        <div style={{
          position: "absolute", top: 14, right: 14, zIndex: 2,
          background: "rgba(255,255,255,0.85)",
          color: COLORS.ink,
          borderRadius: 999,
          padding: "5px 12px",
          fontSize: 12, fontWeight: 700,
        }}>
          {person.age}
        </div>

        {/* blob photo, large, slightly off-center */}
        <div style={{
          position: "absolute",
          top: 36, left: "50%",
          transform: "translateX(-50%)",
          width: "78%",
          aspectRatio: "1 / 1.05",
        }}>
          <BlobPhoto src={person.face} alt={person.name} width="100%" height="100%" seed={blobSeed} />
        </div>

        {/* bottom info — title + city + Say-hi pill (dark text on light card) */}
        <div style={{
          position: "absolute", bottom: 16, left: 18, right: 14,
          display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 26, fontWeight: 800,
              letterSpacing: "-0.035em",
              color: COLORS.ink,
              lineHeight: 1,
            }}>
              {person.name}
            </div>
            <div style={{
              marginTop: 5,
              fontSize: 12, fontWeight: 600,
              color: COLORS.ink2,
              display: "inline-flex", alignItems: "center", gap: 5,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#37C879",
              }} />
              Active now · {person.city}
            </div>
          </div>
          <button onClick={onConnect} style={{
            background: COLORS.ink,
            color: "#fff",
            border: "none",
            borderRadius: 999,
            padding: "9px 16px",
            fontSize: 13, fontWeight: 700,
            cursor: "pointer",
            fontFamily: "'Inter', sans-serif",
            boxShadow: "0 6px 14px rgba(15,40,60,0.20)",
            display: "flex", alignItems: "center", gap: 6,
            flexShrink: 0,
          }}>
            <Icons.Wave style={{ width: 13, height: 13 }} />
            Say hi
          </button>
        </div>
      </div>

      {/* blurb + tags */}
      <div style={{ padding: "12px 22px 0", flexShrink: 0 }}>
        <p style={{
          margin: "0 0 10px",
          fontSize: 13, lineHeight: 1.5,
          color: COLORS.ink2,
          fontWeight: 500,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}>
          {person.blurb}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {person.tags.slice(0, 4).map((tg) => {
            const shared = currentUserTags.includes(tg);
            return <Tag key={tg} label={SOULMATE_DATA.TAG_LABEL[tg] || tg} shared={shared} accent={accent} />;
          })}
        </div>
      </div>

      {/* actions */}
      <div style={{
        padding: "14px 22px 10px",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 18,
        flexShrink: 0,
      }}>
        <CircleButton size={52} onClick={onPass} bg="#fff" color={COLORS.ink2}>
          <Icons.Close style={{ width: 18, height: 18 }} />
        </CircleButton>
        <CircleButton size={64} onClick={onLike} bg={accent} color="#fff"
          shadow={`0 12px 22px ${accent}55`}>
          <Icons.Heart style={{ width: 24, height: 24 }} />
        </CircleButton>
        <CircleButton size={52} onClick={onConnect} bg="#FFD541" color={COLORS.ink}>
          <Icons.Spark style={{ width: 18, height: 18 }} />
        </CircleButton>
      </div>
    </div>
  );
}

function CircleButton({ size, onClick, bg, color, shadow, children }) {
  const [pressed, setPressed] = React.useState(false);
  return (
    <button
      onClick={onClick}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      style={{
        width: size, height: size,
        borderRadius: "50%",
        background: bg,
        border: "none",
        color,
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer",
        boxShadow: shadow || "0 8px 16px rgba(15,50,80,0.12)",
        padding: 0,
        transform: pressed ? "scale(0.92)" : "scale(1)",
        transition: "transform 0.15s ease",
      }}
    >
      {children}
    </button>
  );
}

// Group card — pastel gradient with a fused cluster of blob-clipped member photos.
function GroupCard({ group, onJoin, accent }) {
  return (
    <div style={{
      flex: 1,
      display: "flex", flexDirection: "column",
      minHeight: 0,
    }}>
      <div style={{
        position: "relative",
        margin: "0 22px",
        borderRadius: 32,
        background: group.palette.card,
        flex: "1 1 auto",
        minHeight: 0,
        overflow: "hidden",
        boxShadow: "0 18px 36px rgba(15, 50, 80, 0.14)",
      }}>
        {/* active chip top-right */}
        <div style={{
          position: "absolute", top: 14, right: 14, zIndex: 2,
          background: "#fff",
          borderRadius: 999,
          padding: "6px 12px 6px 9px",
          fontSize: 11, fontWeight: 700,
          color: COLORS.ink,
          display: "flex", alignItems: "center", gap: 6,
          boxShadow: "0 4px 10px rgba(15,50,80,0.10)",
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#37C879",
            animation: "pulse-dot 1.6s ease-in-out infinite",
          }} />
          {group.activeCount} active
        </div>

        {/* fused cluster of blob photos */}
        <div style={{
          position: "absolute",
          top: 36, left: "50%",
          transform: "translateX(-50%)",
          width: "82%",
          aspectRatio: "1 / 0.92",
        }}>
          <FusedBlobCluster members={group.members} />
        </div>

        {/* bottom info (dark text on light card) */}
        <div style={{
          position: "absolute", bottom: 16, left: 20, right: 14,
          display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12,
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: 22, fontWeight: 800,
              letterSpacing: "-0.035em",
              color: COLORS.ink,
              lineHeight: 1.05,
            }}>
              {group.title}
            </div>
            <div style={{
              marginTop: 5,
              fontSize: 12, fontWeight: 600,
              color: COLORS.ink2,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              Community · {group.scene}
            </div>
          </div>
          <button onClick={onJoin} style={{
            background: COLORS.ink,
            color: "#fff",
            border: "none",
            borderRadius: 999,
            padding: "10px 16px",
            fontSize: 13, fontWeight: 700,
            cursor: "pointer",
            fontFamily: "'Inter', sans-serif",
            boxShadow: "0 6px 14px rgba(15,40,60,0.22)",
            display: "flex", alignItems: "center", gap: 6,
            flexShrink: 0,
          }}>
            Join now
            <Icons.Arrow style={{ width: 13, height: 13 }} />
          </button>
        </div>
      </div>

      {/* vibe + tags row below card */}
      <div style={{ padding: "12px 22px 0", flexShrink: 0 }}>
        <div style={{
          fontSize: 12.5, color: COLORS.ink2,
          fontWeight: 500,
          marginBottom: 8,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <Icons.Clock style={{ width: 13, height: 13, color: COLORS.ink3 }} />
          {group.countdown} · {group.vibe}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {group.sharedTags.map((tg) => (
            <Tag key={tg} label={SOULMATE_DATA.TAG_LABEL[tg] || tg} shared accent={accent} />
          ))}
        </div>
      </div>

      <div style={{ padding: "12px 0", flexShrink: 0 }} />
    </div>
  );
}

// 4 member photos arranged as overlapping blob shapes — mimics a cluster of bubbles.
function FusedBlobCluster({ members }) {
  const top4 = members.slice(0, 4);
  // hand-tuned percent positions so the 4 portraits cluster organically.
  const layout = [
    { top: "0%",   left: "8%",  w: "50%", h: "55%", seed: 0, z: 2 },
    { top: "4%",   left: "58%", w: "38%", h: "44%", seed: 1, z: 1 },
    { top: "44%",  left: "0%",  w: "42%", h: "48%", seed: 2, z: 3 },
    { top: "42%",  left: "40%", w: "56%", h: "58%", seed: 3, z: 4 },
  ];
  const extras = members.length - 4;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {top4.map((m, i) => {
        const p = layout[i];
        return (
          <div key={m.id} style={{
            position: "absolute",
            top: p.top, left: p.left,
            width: p.w, height: p.h,
            zIndex: p.z,
          }}>
            <BlobPhoto src={m.face} alt={m.name} width="100%" height="100%" seed={p.seed} ringSize={4} />
          </div>
        );
      })}
      {extras > 0 && (
        <div style={{
          position: "absolute",
          right: "-2%", bottom: "8%",
          width: 38, height: 38,
          borderRadius: "50%",
          background: "#FFD541",
          color: COLORS.ink,
          fontFamily: "'Inter', sans-serif",
          fontSize: 12, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 5,
          boxShadow: "0 6px 12px rgba(15,50,80,0.18)",
          transform: "rotate(8deg)",
        }}>
          +{extras}
        </div>
      )}
    </div>
  );
}

function ExplorePage({ tab, setTab, peopleIdx, setPeopleIdx, groupIdx, setGroupIdx, accent, onNavigate, currentUser, variant = "v2" }) {
  const data = window.SOULMATE_DATA;
  const person = data.PEOPLE[peopleIdx % data.PEOPLE.length];
  const group = data.GROUPS[groupIdx % data.GROUPS.length];
  // Pick PeopleCard / GroupCard from the variant registry; fall back to v2.
  const cards = (window.SOULMATE_CARDS && window.SOULMATE_CARDS[variant])
    || window.SOULMATE_CARDS.v2;
  const PCard = cards.PeopleCard;
  const GCard = cards.GroupCard;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <AppHeader
        avatarSrc={currentUser.face}
        accent={accent}
        notifCount={1}
        onAvatarClick={() => onNavigate("me")}
        onBellClick={() => {}}
      />
      <TabSwitcher value={tab} onChange={setTab} accent={accent} />

      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        {tab === "people" ? (
          <PCard
            key={`${variant}-${person.id}`}
            person={person}
            currentUserTags={currentUser.tags}
            blobSeed={peopleIdx}
            accent={accent}
            onPass={() => setPeopleIdx((i) => (i + 1) % data.PEOPLE.length)}
            onLike={() => setPeopleIdx((i) => (i + 1) % data.PEOPLE.length)}
            onConnect={() => onNavigate("group")}
          />
        ) : (
          <GCard
            key={`${variant}-${group.id}`}
            group={group}
            accent={accent}
            onJoin={() => onNavigate("group")}
          />
        )}
      </div>
    </div>
  );
}

// Register v2 cards as the default in the variant registry.
window.SOULMATE_CARDS = window.SOULMATE_CARDS || {};
window.SOULMATE_CARDS.v2 = { PeopleCard, GroupCard };

Object.assign(window, { ExplorePage, AppHeader, TabSwitcher, PeopleCard, GroupCard, FusedBlobCluster, BlobPhoto, CircleButton });
