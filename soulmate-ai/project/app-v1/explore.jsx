// Explore page — v1: tilted PhotoCard style.

function AppHeader({ avatarSrc, accent, onAvatarClick, onBellClick, notifCount, showSearch = true }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 20px 8px",
      flexShrink: 0,
    }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <h1 style={{
          margin: 0, fontFamily: "'Inter', sans-serif",
          fontSize: 28, fontWeight: 800, letterSpacing: "-0.035em",
          color: COLORS.ink,
        }}>soulmate</h1>
        <span style={{
          fontFamily: "'Inter', sans-serif", fontSize: 10, fontWeight: 800,
          letterSpacing: "0.14em", color: "#fff", textTransform: "uppercase",
          padding: "3px 7px", borderRadius: 6, background: accent,
          alignSelf: "center", marginLeft: 2,
        }}>ai</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {showSearch && (
          <button onClick={onBellClick} style={{
            width: 40, height: 40, borderRadius: "50%", background: COLORS.paper,
            border: "none", color: COLORS.ink,
            display: "flex", alignItems: "center", justifyContent: "center",
            position: "relative", cursor: "pointer", boxShadow: COLORS.shadowCard,
          }}>
            <Icons.Search style={{ width: 18, height: 18 }} />
            {notifCount > 0 && (
              <span style={{
                position: "absolute", top: 6, right: 7, width: 8, height: 8,
                borderRadius: "50%", background: "#FF6B7A",
                boxShadow: "0 0 0 2px #fff",
              }} />
            )}
          </button>
        )}
        <button onClick={onAvatarClick} style={{
          width: 40, height: 40, borderRadius: "50%", overflow: "hidden",
          border: "2px solid #fff", padding: 0, background: "transparent",
          cursor: "pointer", boxShadow: COLORS.shadowCard,
        }}>
          <img src={avatarSrc} alt="me" style={{ width: "100%", height: "100%", objectFit: "cover" }} draggable={false} />
        </button>
      </div>
    </div>
  );
}

function TabSwitcher({ value, onChange, accent }) {
  const tabs = [{ id: "people", label: "People" }, { id: "group", label: "Group" }];
  return (
    <div style={{ padding: "4px 20px 14px", flexShrink: 0 }}>
      <div style={{
        display: "flex", background: "rgba(255,255,255,0.55)",
        borderRadius: 999, padding: 4, position: "relative",
      }}>
        <div style={{
          position: "absolute", top: 4, bottom: 4,
          left: value === "people" ? 4 : "calc(50% + 0px)",
          right: value === "people" ? "calc(50% + 0px)" : 4,
          borderRadius: 999, background: COLORS.ink,
          transition: "left 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), right 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }} />
        {tabs.map((t) => (
          <button key={t.id} onClick={() => onChange(t.id)} style={{
            flex: 1, padding: "10px 0", border: "none", background: "transparent",
            cursor: "pointer", position: "relative", zIndex: 1,
            color: value === t.id ? "#fff" : COLORS.ink2,
            fontWeight: 700, fontSize: 14, letterSpacing: "-0.01em",
            fontFamily: "'Inter', sans-serif", transition: "color 0.2s",
          }}>{t.label}</button>
        ))}
      </div>
    </div>
  );
}

// People card — tilted PhotoCard + shadow card behind.
function PeopleCard({ person, currentUserTags, onPass, onLike, onConnect, blobSeed, accent }) {
  const sharedCount = currentUserTags.filter(t => person.tags.includes(t)).length;
  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column", minHeight: 0, gap: 14,
    }}>
      <div style={{
        position: "relative", flex: "0 0 360px",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <div style={{
          position: "absolute", width: 245, height: 320, borderRadius: 28,
          background: person.palette.tint,
          transform: "rotate(-6deg) translateY(8px)",
          boxShadow: "0 10px 24px rgba(15,50,80,0.10)",
        }} />
        <div style={{ position: "relative", transform: "rotate(2deg)" }}>
          <PhotoCard src={person.face} alt={person.name} width={260} height={336} radius={28} />
          <div style={{
            position: "absolute", top: 16, left: 14,
            background: "#fff", color: COLORS.ink, borderRadius: 999,
            padding: "6px 11px 6px 8px", fontSize: 11, fontWeight: 700,
            letterSpacing: "-0.005em",
            display: "flex", alignItems: "center", gap: 6,
            boxShadow: "0 4px 10px rgba(15,50,80,0.12)",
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
          <div style={{
            position: "absolute", bottom: 14, right: 14,
            background: "#fff", color: COLORS.ink, borderRadius: 999,
            padding: "5px 12px", fontSize: 12, fontWeight: 700,
            boxShadow: "0 4px 10px rgba(15,50,80,0.12)",
          }}>{person.age}</div>
        </div>
      </div>

      <div style={{ padding: "0 22px", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
          <h2 style={{
            margin: 0, fontFamily: "'Inter', sans-serif",
            fontSize: 28, fontWeight: 800, letterSpacing: "-0.035em",
            color: COLORS.ink, lineHeight: 1,
          }}>{person.name}</h2>
          <span style={{
            fontSize: 12, fontWeight: 600, color: COLORS.ink3,
            display: "inline-flex", alignItems: "center", gap: 4,
          }}>
            <Icons.Pin style={{ width: 11, height: 11 }} />
            {person.city}
          </span>
        </div>
        <p style={{
          margin: "0 0 12px", fontSize: 13, lineHeight: 1.5,
          color: COLORS.ink2,
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          <span style={{ marginRight: 4 }}>👋</span>{person.blurb}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {person.tags.slice(0, 4).map((t) => {
            const shared = currentUserTags.includes(t);
            return <Tag key={t} label={SOULMATE_DATA.TAG_LABEL[t] || t} shared={shared} accent={accent} />;
          })}
        </div>
      </div>

      <div style={{
        padding: "4px 22px 14px",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 18,
        flexShrink: 0,
      }}>
        <CircleButton size={56} onClick={onPass} bg="#fff" color={COLORS.ink2}>
          <Icons.Close style={{ width: 20, height: 20 }} />
        </CircleButton>
        <CircleButton size={72} onClick={onLike} bg={accent} color="#fff"
          shadow={`0 12px 24px ${accent}55`}>
          <Icons.Heart style={{ width: 28, height: 28 }} />
        </CircleButton>
        <CircleButton size={56} onClick={onConnect} bg="#FFD541" color={COLORS.ink}>
          <Icons.Spark style={{ width: 20, height: 20 }} />
        </CircleButton>
      </div>
    </div>
  );
}

function CircleButton({ size, onClick, bg, color, shadow, children }) {
  const [pressed, setPressed] = React.useState(false);
  return (
    <button onClick={onClick}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      style={{
        width: size, height: size, borderRadius: "50%",
        background: bg, border: "none", color,
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer",
        boxShadow: shadow || "0 8px 16px rgba(15,50,80,0.12)",
        padding: 0,
        transform: pressed ? "scale(0.92)" : "scale(1)",
        transition: "transform 0.15s ease",
      }}>
      {children}
    </button>
  );
}

// Group card — fanned polaroid-like PhotoCards.
function GroupCard({ group, onJoin, accent }) {
  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column", minHeight: 0, gap: 14,
    }}>
      <div style={{
        position: "relative", flex: "0 0 280px",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <FannedCluster members={group.members} accent={accent} />
        <div style={{
          position: "absolute", top: 12, right: 22,
          background: "#fff", borderRadius: 999,
          padding: "6px 12px 6px 9px",
          fontSize: 11, fontWeight: 700, color: COLORS.ink,
          display: "flex", alignItems: "center", gap: 6,
          boxShadow: "0 4px 10px rgba(15,50,80,0.12)",
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            background: "#37C879",
            animation: "pulse-dot 1.6s ease-in-out infinite",
          }} />
          {group.activeCount} active
        </div>
      </div>

      <div style={{ padding: "0 22px", flex: 1, minHeight: 0 }}>
        <h2 style={{
          margin: 0, fontFamily: "'Inter', sans-serif",
          fontSize: 24, fontWeight: 800, letterSpacing: "-0.03em",
          color: COLORS.ink, lineHeight: 1.1, marginBottom: 6,
        }}>{group.title}</h2>
        <p style={{ margin: "0 0 10px", fontSize: 13, lineHeight: 1.5, color: COLORS.ink2 }}>
          {group.vibe}
        </p>
        <div style={{
          fontSize: 11.5, color: COLORS.ink3, fontWeight: 600,
          marginBottom: 12,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <Icons.Pin style={{ width: 12, height: 12 }} />
          {group.scene} · {group.countdown}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {group.sharedTags.map((t) => (
            <Tag key={t} label={SOULMATE_DATA.TAG_LABEL[t] || t} shared accent={accent} />
          ))}
        </div>
      </div>

      <div style={{ padding: "0 22px 14px", flexShrink: 0 }}>
        <button onClick={onJoin} style={{
          width: "100%", padding: "16px", borderRadius: 22,
          border: "none", cursor: "pointer",
          background: COLORS.ink, color: "#fff",
          fontWeight: 700, fontSize: 15, letterSpacing: "-0.01em",
          fontFamily: "'Inter', sans-serif",
          boxShadow: "0 10px 20px rgba(15,50,80,0.18)",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>Join group<Icons.Arrow style={{ width: 16, height: 16 }} /></button>
      </div>
    </div>
  );
}

function FannedCluster({ members, accent }) {
  const top3 = members.slice(0, 3);
  const positions = [
    { tilt: -10, x: -76, y: 14, z: 1 },
    { tilt: 4,   x: 0,   y: 0,  z: 3 },
    { tilt: 14,  x: 76,  y: 18, z: 2 },
  ];
  const extras = members.length - 3;
  return (
    <div style={{ position: "relative", width: 280, height: 240 }}>
      {top3.map((m, i) => {
        const p = positions[i];
        return (
          <div key={m.id} style={{
            position: "absolute", left: "50%", top: 0,
            transform: `translate(calc(-50% + ${p.x}px), ${p.y}px) rotate(${p.tilt}deg)`,
            zIndex: p.z,
          }}>
            <PhotoCard src={m.face} alt={m.name} width={130} height={170} radius={22} tilt={0} />
          </div>
        );
      })}
      {extras > 0 && (
        <div style={{
          position: "absolute", left: "calc(50% + 96px)", bottom: 28,
          width: 44, height: 44, borderRadius: "50%",
          background: "#FFD541", color: COLORS.ink,
          fontFamily: "'Inter', sans-serif",
          fontSize: 13, fontWeight: 800,
          display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 5, boxShadow: "0 6px 14px rgba(15,50,80,0.16)",
          transform: "rotate(8deg)",
        }}>+{extras}</div>
      )}
    </div>
  );
}

function ExplorePage({ tab, setTab, peopleIdx, setPeopleIdx, groupIdx, setGroupIdx, accent, onNavigate, currentUser }) {
  const data = window.SOULMATE_DATA;
  const person = data.PEOPLE[peopleIdx % data.PEOPLE.length];
  const group = data.GROUPS[groupIdx % data.GROUPS.length];
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <AppHeader avatarSrc={currentUser.face} accent={accent} notifCount={1}
        onAvatarClick={() => onNavigate("me")} onBellClick={() => {}} />
      <TabSwitcher value={tab} onChange={setTab} accent={accent} />
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        {tab === "people" ? (
          <PeopleCard key={person.id} person={person} currentUserTags={currentUser.tags}
            blobSeed={peopleIdx} accent={accent}
            onPass={() => setPeopleIdx((i) => (i + 1) % data.PEOPLE.length)}
            onLike={() => setPeopleIdx((i) => (i + 1) % data.PEOPLE.length)}
            onConnect={() => onNavigate("group")} />
        ) : (
          <GroupCard key={group.id} group={group} accent={accent}
            onJoin={() => onNavigate("group")} />
        )}
      </div>
    </div>
  );
}

Object.assign(window, { ExplorePage, AppHeader, TabSwitcher, PeopleCard, GroupCard, FannedCluster, CircleButton });
