// Sphere style — bone background, bold serif headlines, colorful organic
// blobs as "vibe spheres", soft pastel tile rows. Playful and editorial.
// Applied to the Explore screen (People + Group tabs).

const SPHERE_BG = "#F2EDE3";
const SPHERE_INK = "#171415";
const SPHERE_INK2 = "#6B5F58";

// Curated, named blob colors. Each entry pairs a background with a contrasting
// text/ink color so vibe labels read cleanly inside the sphere.
const SPHERE_PALETTE = {
  kiwi: { bg: "#CADC60", ink: "#1F1A12" },
  pink: { bg: "#F1B5DE", ink: "#171415" },
  babyblue: { bg: "#BFDDF4", ink: "#171415" },
  forest: { bg: "#1F4A40", ink: "#EFE7D9" },
  cream: { bg: "#F5F1E6", ink: "#171415" },
  ember: { bg: "#E84C30", ink: "#FCEFE8" },
  marigold: { bg: "#EBC265", ink: "#1F1A12" },
  lilac: { bg: "#D7CFF0", ink: "#2F1A40" }
};

// Map each lifestyle tag to one of the sphere colors. Tags share colors with
// other tags in their family so the picker reads as a system, not a free-for-all.
const TAG_TO_SPHERE = {
  "intellectual": "kiwi",
  "minimalist": "babyblue",
  "cozy": "pink",
  "night-owl": "forest",
  "early-bird": "marigold",
  "music-lover": "lilac",
  "artistic": "ember",
  "foodie": "pink",
  "outdoorsy": "forest",
  "adventurous": "marigold",
  "fitness": "babyblue",
  "homebody": "lilac",
  "pet-parent": "lilac",
  "traveler": "marigold",
  "social": "ember"
};

function sphereFor(tag) {
  return SPHERE_PALETTE[TAG_TO_SPHERE[tag] || "kiwi"];
}

// Per-group accent palette — pick one stable swatch based on the group id so
// every screen showing this group (explore card, joined list, chat header)
// uses the same chip color.
const GROUP_ACCENTS = [
{ bg: "#3683F1", ink: "#F4EBDE" }, // blue
{ bg: "#F1B5DE", ink: "#171415" }, // pink
{ bg: "#CADC60", ink: "#1F1A12" }, // kiwi
{ bg: "#EBC265", ink: "#1F1A12" }, // marigold
{ bg: "#E84C30", ink: "#FCEFE8" }, // ember
{ bg: "#D7CFF0", ink: "#2F1A40" }, // lilac
{ bg: "#BFDDF4", ink: "#171415" } // baby blue
];
function groupAccent(group) {
  // Hash the group id to a stable index — same id → same color forever.
  const id = String(group?.id || "");
  let h = 0;
  for (let i = 0; i < id.length; i++) h = h * 31 + id.charCodeAt(i) | 0;
  return GROUP_ACCENTS[Math.abs(h) % GROUP_ACCENTS.length];
}
// Highly asymmetric border-radius makes each blob feel hand-drawn.
const SPHERE_SHAPES = [
"38% 62% 71% 29% / 57% 35% 65% 43%",
"63% 37% 30% 70% / 41% 65% 35% 59%",
"72% 28% 56% 44% / 33% 62% 38% 67%",
"26% 74% 39% 61% / 68% 30% 70% 32%",
"57% 43% 78% 22% / 25% 71% 29% 75%",
"44% 56% 33% 67% / 71% 29% 60% 40%",
"67% 33% 65% 35% / 38% 72% 28% 62%",
"31% 69% 24% 76% / 60% 30% 70% 40%"];

// Gentle squircle shapes for tag blobs — softer than SPHERE_SHAPES,
// matching the reference's chunky rounded-squares.
const TAG_SHAPES = [
  "38% 62% 55% 45% / 52% 44% 56% 48%",
  "62% 38% 44% 56% / 46% 58% 42% 54%",
  "45% 55% 66% 34% / 57% 43% 61% 39%",
  "58% 42% 36% 64% / 38% 62% 46% 54%",
  "34% 66% 52% 48% / 62% 38% 55% 45%",
  "66% 34% 48% 52% / 44% 56% 38% 62%",
  "42% 58% 60% 40% / 36% 64% 52% 48%",
  "56% 44% 38% 62% / 60% 40% 44% 56%",
];


function VibeSphere({ tag, size = 96, seed = 0, style }) {
  const c = sphereFor(tag);
  const label = window.SOULMATE_DATA.TAG_LABEL[tag] || tag;
  // Auto-shrink font for longer labels so they fit inside the sphere.
  const fontSize = label.length > 9 ? size * 0.16 : label.length > 6 ? size * 0.20 : size * 0.24;
  return (
    <div style={{
      width: size, height: size,
      borderRadius: SPHERE_SHAPES[seed % SPHERE_SHAPES.length],
      background: c.bg,
      color: c.ink,
      display: "flex", alignItems: "center", justifyContent: "center",
      textAlign: "center",
      padding: "0 8%",

      fontStyle: "italic",

      fontSize,
      letterSpacing: "-0.01em",
      lineHeight: 1.05,
      ...style, fontFamily: "Inter", fontWeight: "600"
    }}>
      {label}
    </div>);

}

// The Soulmate wordmark in serif — replaces the Inter wordmark for this theme.
function SphereHeader({ avatarSrc, onAvatarClick, accent, onSignOut }) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "10px 20px 6px",
      flexShrink: 0,
      position: "relative"
    }}>
      <button onClick={() => setMenuOpen((o) => !o)} style={{
        width: 38, height: 38, borderRadius: 12,
        background: menuOpen ? SPHERE_INK : "transparent",
        border: `1.5px solid ${SPHERE_INK}`,
        color: menuOpen ? "#FBF6EC" : SPHERE_INK,
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", padding: 0,
        flexShrink: 0
      }}>
        <Icons.Menu style={{ width: 18, height: 18 }} />
      </button>

      <h1 style={{
        margin: 0,
        fontFamily: "'Fraunces', 'Times New Roman', serif",
        fontWeight: 700,
        fontStyle: "italic",
        fontSize: 26,
        letterSpacing: "-0.025em",
        color: SPHERE_INK
      }}>
        soulmate<span style={{
          fontFamily: "'Inter', sans-serif",
          fontStyle: "normal",
          fontWeight: 800,
          fontSize: 10,
          letterSpacing: "0.14em",
          color: "#fff",
          textTransform: "uppercase",
          padding: "2px 6px",
          borderRadius: 5,
          background: accent || "#3683F1",
          marginLeft: 6,
          verticalAlign: "middle"
        }}>ai</span>
      </h1>

      <button onClick={onAvatarClick} style={{
        width: 50, height: 50, borderRadius: 14,
        overflow: "hidden",
        border: `2px solid ${SPHERE_INK}`,
        padding: 0, background: SPHERE_BG,
        cursor: "pointer",
        position: "relative",
        flexShrink: 0
      }}>
        <img src={avatarSrc} alt="me"
        style={{ width: "100%", height: "100%", objectFit: "cover" }} draggable={false} />
      </button>

      {/* Settings drawer — slides in over the full screen from the left */}
      {menuOpen &&
      <SettingsMenu onClose={() => setMenuOpen(false)} onSignOut={onSignOut} />
      }
    </div>);

}

// Settings drawer — slides in from the left over the screen content.
function SettingsMenu({ onClose, onSignOut }) {
  const items = [
  { icon: "Edit", label: "Edit profile", sub: "Name, age, photos" },
  { icon: "Bell", label: "Notifications", sub: "Manage what pings you" },
  { icon: "Shield", label: "Privacy", sub: "Who sees your vibes" },
  { icon: "Settings", label: "Account settings", sub: "Email, password, plan" },
  { icon: "Help", label: "Help & support", sub: "FAQ, contact us" }];

  return (
    <>
      {/* Dim backdrop */}
      <div onClick={onClose} style={{
        position: "fixed", inset: 0, zIndex: 40,
        background: "rgba(23,20,21,0.32)",
        animation: "fadeIn 0.22s ease"
      }} />

      {/* Drawer panel — slides in from left */}
      <div style={{
        position: "fixed",
        top: 0, left: 0, bottom: 0,
        width: "76%",
        maxWidth: 300,
        background: "#FBF6EC",
        zIndex: 41,
        display: "flex", flexDirection: "column",
        borderRadius: "0 28px 28px 0",
        overflow: "hidden",
        animation: "slideInLeft 0.26s cubic-bezier(0.32,0,0.12,1)"
      }}>
        {/* Drawer header */}
        <div style={{
          padding: "52px 24px 20px",
          background: SPHERE_INK,
          flexShrink: 0
        }}>
          <div style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 800,
            fontStyle: "italic",
            fontSize: 28,
            letterSpacing: "-0.03em",
            color: "#FBF6EC",
            lineHeight: 1
          }}>
            soulmate<span style={{
              fontFamily: "'Inter', sans-serif",
              fontStyle: "normal",
              fontWeight: 800,
              fontSize: 10,
              letterSpacing: "0.14em",
              color: SPHERE_INK,
              textTransform: "uppercase",
              padding: "2px 6px",
              borderRadius: 5,
              background: "#3683F1",
              marginLeft: 7,
              verticalAlign: "middle"
            }}>ai</span>
          </div>
          <div style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 12.5,
            fontWeight: 500,
            color: "rgba(244,235,222,0.6)",
            marginTop: 8,
            letterSpacing: "-0.005em"
          }}>
            @wren · Seattle
          </div>
        </div>

        {/* Menu items */}
        <div style={{
          flex: 1, overflowY: "auto",
          padding: "10px 10px 0"
        }}>
          {items.map((it, i) => {
            const Icon = Icons[it.icon];
            return (
              <button key={i} onClick={onClose} style={{
                width: "100%",
                display: "flex", alignItems: "center", gap: 14,
                padding: "12px 14px",
                background: "transparent", border: "none",
                cursor: "pointer", borderRadius: 14,
                color: SPHERE_INK, textAlign: "left"
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 11,
                  background: SPHERE_BG,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0
                }}>
                  {Icon && <Icon style={{ width: 17, height: 17 }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600, fontSize: 14,
                    color: SPHERE_INK,
                    letterSpacing: "-0.01em"
                  }}>{it.label}</div>
                  <div style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: 11.5,
                    color: SPHERE_INK2,
                    marginTop: 1
                  }}>{it.sub}</div>
                </div>
              </button>);

          })}
        </div>

        {/* Sign out at bottom */}
        <div style={{ padding: "10px 10px 28px", flexShrink: 0 }}>
          <div style={{ height: 1, background: "rgba(23,20,21,0.08)", margin: "0 6px 10px" }} />
          <button onClick={() => {onClose();onSignOut && onSignOut();}} style={{
            width: "100%",
            display: "flex", alignItems: "center", gap: 14,
            padding: "12px 14px",
            background: "transparent", border: "none",
            cursor: "pointer", borderRadius: 14,
            color: "#C2362A", textAlign: "left"
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 11,
              background: "rgba(194,54,42,0.10)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0
            }}>
              <Icons.SignOut style={{ width: 17, height: 17 }} />
            </div>
            <div style={{
              fontFamily: "'Inter', sans-serif",
              fontWeight: 600, fontSize: 14,
              letterSpacing: "-0.01em"
            }}>Sign out</div>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes slideInLeft {
          from { transform: translateX(-100%); }
          to   { transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </>);

}

// Pill segmented tab switcher — black active fill, no-fill inactive. Lives
// inline so it reads as part of the editorial layout, not a chrome bar.
function SphereTabSwitcher({ value, onChange }) {
  const tabs = [
  { id: "people", label: "people" },
  { id: "group", label: "circles" }];

  return (
    <div style={{
      padding: "4px 20px 10px",
      display: "flex", gap: 8,
      flexShrink: 0
    }}>
      {tabs.map((t) => {
        const active = value === t.id;
        return (
          <button key={t.id} onClick={() => onChange(t.id)} style={{
            padding: "8px 16px",
            borderRadius: 999,
            border: active ? "none" : `1.5px solid ${SPHERE_INK}`,
            background: active ? SPHERE_INK : "transparent",
            color: active ? "#FBF6EC" : SPHERE_INK,
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: 13,
            letterSpacing: "-0.005em",
            cursor: "pointer"
          }}>
            {t.label}
          </button>);

      })}
    </div>);

}

// People card — bone bg, big serif name, hero portrait sphere, scatter of
// vibe spheres, blurb tile and action row.
function SpherePeopleCard({ person, currentUserTags, onPass, onLike, onConnect, blobSeed, accent, matchStyle = "weight" }) {
  // Each card gets a "color family" — the name color and the chip background
  // are pulled from the same family so they read as a coherent pair (Iris in
  // pink with a pink "Portland · 26" chip, Akio in green with a green chip).
  // Each card gets a "color family" — the saturated name color and the soft
  // chip background are pulled from the same hue family, so Iris in pink has
  // a pink "Portland · 26" chip, Akio in green has a green chip, etc.
  const CARD_FAMILIES = [
  { name: "#C2548E", chipBg: "#F1B5DE", chipInk: "#171415" }, // pink
  { name: "#1F4A40", chipBg: "#CADC60", chipInk: "#1F1A12" }, // green
  { name: "#E84C30", chipBg: "#FFCEC0", chipInk: "#7A1A0E" }, // red / coral
  { name: "#7A4DAA", chipBg: "#D7CFF0", chipInk: "#2F1A40" }, // purple
  { name: "#C97A1A", chipBg: "#EBC265", chipInk: "#1F1A12" } // amber
  ];
  const family = CARD_FAMILIES[blobSeed % CARD_FAMILIES.length];
  const portraitBg = family.chipBg;
  const nameColor = family.name;

  // All of the person's tags (up to 6) scatter around the portrait. Shared
  // vibes (tags the current user also has) are differentiated by SHAPE and
  // WEIGHT — perfect circle + extra-bold italic — without any colour change,
  // so the highlight blue is reserved for the like button.
  const allTags = person.tags.slice(0, 6);
  const sharedSet = new Set(currentUserTags);

  // Sort tags so the 4 longest labels go to corner slots (TL,TR,BL,BR)
  // and shorter labels fill mid-side slots — biggest blobs at the corners.
  function sortTagsForLayout(tags, count) {
    const sorted = [...tags].sort((a, b) => {
      const la = (window.SOULMATE_DATA.TAG_LABEL[a] || a).length;
      const lb = (window.SOULMATE_DATA.TAG_LABEL[b] || b).length;
      return lb - la; // descending: longest first
    });
    if (count >= 6) {
      // Slot order: TL,TR,ML,MR,BL,BR — assign longest to corners (0,1,4,5)
      return [sorted[0], sorted[1], sorted[4], sorted[5], sorted[2], sorted[3]];
    } else if (count === 5) {
      // Slot order: TL,TR,ML,BL,BR — longest to corners (0,1,3,4)
      return [sorted[0], sorted[1], sorted[4] || sorted[0], sorted[2], sorted[3]];
    }
    // 4 tags — all corners, longest first
    return sorted.slice(0, 4);
  }

  const orderedTags = sortTagsForLayout(allTags, allTags.length);

  // Tag layout — 4-corner distribution matching the reference image.
  // Each tag fills a corner (TL, TR, BL, BR) + optional sides.
  // Three variants per count give per-person variety via blobSeed.
  function getTagSlots(count, seed) {
    const POOL_6 = [
      [
        { top:  3, left:  -4, rot: -6 },   // TL
        { top: 10, right: -8, rot:  5 },   // TR
        { top: 120, left: -10, rot: -4 },  // ML
        { top: 120, right: -8, rot:  4 },  // MR
        { top: 234, left:   8, rot: -5 },  // BL
        { top: 228, right: -8, rot:  5 },  // BR
      ],
      [
        { top:  7, left:   0, rot: -5 },
        { top:  8, right: -12, rot:  7 },
        { top: 126, left:  -8, rot:  5 },
        { top: 118, right: -10, rot: -4 },
        { top: 238, left:  16, rot: -6 },
        { top: 222, right:  4, rot:  5 },
      ],
      [
        { top: -1, left:   6, rot: -7 },
        { top: 16, right:  -6, rot:  6 },
        { top: 118, left: -12, rot: -5 },
        { top: 126, right: -12, rot:  5 },
        { top: 240, left:   4, rot: -4 },
        { top: 226, right:  10, rot:  7 },
      ],
    ];
    const POOL_5 = [
      [
        { top:  3, left:  -4, rot: -6 },
        { top: 10, right: -8, rot:  5 },
        { top: 120, left: -10, rot: -4 },
        { top: 234, left:   8, rot: -5 },
        { top: 228, right: -8, rot:  5 },
      ],
      [
        { top:  9, left:   0, rot: -5 },
        { top:  8, right: -12, rot:  7 },
        { top: 126, left:  -8, rot:  5 },
        { top: 238, left:  18, rot: -6 },
        { top: 224, right:  4, rot:  5 },
      ],
      [
        { top: -1, left:   6, rot: -7 },
        { top: 14, right:  -6, rot:  6 },
        { top: 118, left: -12, rot: -5 },
        { top: 240, left:   4, rot: -4 },
        { top: 226, right: -12, rot:  6 },
      ],
    ];
    const POOL_4 = [
      [
        { top:  3, left:  -4, rot: -6 },
        { top: 10, right: -8, rot:  5 },
        { top: 234, left:   8, rot: -5 },
        { top: 228, right: -8, rot:  5 },
      ],
      [
        { top:  9, left:   0, rot: -5 },
        { top:  8, right: -12, rot:  7 },
        { top: 238, left:  18, rot: -6 },
        { top: 224, right:  4, rot:  4 },
      ],
      [
        { top: -1, left:   6, rot: -7 },
        { top: 14, right:  -6, rot:  6 },
        { top: 240, left:   4, rot: -4 },
        { top: 226, right: -12, rot:  6 },
      ],
    ];
    const pool = count >= 6 ? POOL_6 : count === 5 ? POOL_5 : POOL_4;
    return pool[seed % pool.length];
  }

    const SATELLITE_SLOTS = getTagSlots(allTags.length, blobSeed);



  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
      padding: "0 22px 12px"
    }}>
      {/* Headline — italic serif, two lines */}
      <div style={{ marginBottom: 6, flexShrink: 0 }}>
        <div style={{
          fontFamily: "'Fraunces', serif",
          fontWeight: 800,
          fontSize: 30,
          lineHeight: 1.0,
          color: SPHERE_INK,
          letterSpacing: "-0.03em"
        }}>
          Meet
        </div>
        <div style={{
          fontFamily: "'Fraunces', serif",

          fontStyle: "italic",
          fontSize: 44,
          lineHeight: 1.0,
          color: nameColor,
          letterSpacing: "-0.035em",
          marginTop: 2, fontWeight: "500"
        }}>
          {person.name}.
        </div>
      </div>

      {/* Sphere cluster — portrait + all tags scattered around */}
      <div style={{
        position: "relative",
        flex: "0 1 auto",
        height: 326,
        margin: "8px 0 22px"
      }}>
        {/* Hero portrait sphere — larger, zIndex 2 so it always renders
                                  above any tag that strays into its bounding box corners */}
        <div style={{
          position: "absolute",
          top: 55, left: "50%",
          transform: "translateX(-50%)",
          width: 210, height: 210,
          borderRadius: SPHERE_SHAPES[(blobSeed + 1) % SPHERE_SHAPES.length],
          background: portraitBg,
          overflow: "hidden",
          zIndex: 2
        }}>
          <img src={person.face} alt={person.name}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%" }}
          draggable={false} />
        </div>

        {/* All vibe tags as auto-sized balloons orbiting the portrait.
                                              Matched vibes: solid palette fill, sans-serif label inside.
                                              Unmatched: outlined "ghost" blob in the same hue. All blobs are
                                              irregular (no square), font is Inter 14, padding adjusts size. */}
        {orderedTags.map((tg, i) => {
          const slot = SATELLITE_SLOTS[i];
          if (!slot) return null;
          const isShared = sharedSet.has(tg);
          const tagColor = sphereFor(tg);
          const label = window.SOULMATE_DATA.TAG_LABEL[tg] || tg;
          return (
            <div key={tg} style={{
              position: "absolute",
              top: slot.top,
              left: slot.left,
              right: slot.right,
              transform: `rotate(${slot.rot}deg)`,
              zIndex: 1
            }}>
              <div style={{
                width: label.length >= 10 ? 92 : label.length >= 6 ? 80 : 68,
                height: label.length >= 10 ? 92 : label.length >= 6 ? 80 : 68,
                borderRadius: TAG_SHAPES[(blobSeed + i) % TAG_SHAPES.length],
                background: isShared ? tagColor.bg : "transparent",
                color: isShared ? tagColor.ink : SPHERE_INK,
                border: isShared ? "none" : `2.5px solid ${tagColor.bg}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                textAlign: "center",
                padding: "6px 10px",
                fontFamily: "'Inter', sans-serif",
                fontStyle: "normal",
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: "-0.01em",
                lineHeight: 1.2,
              }}>
                {label}
              </div>
            </div>);

        })}
      </div>

      {/* Pastel info tile — city + blurb, chip label like the reference */}
      <div style={{
        background: "#FBF6EC",
        borderRadius: 16,
        padding: "12px 14px 12px",
        marginBottom: 12,
        flexShrink: 0
      }}>
        <div style={{ display: "inline-flex", marginBottom: 6 }}>
          <span style={{
            fontFamily: "'Fraunces', serif",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 12,
            letterSpacing: "-0.005em",
            color: family.chipInk,
            background: family.chipBg,
            padding: "3px 10px",
            borderRadius: 999
          }}>
            {person.city} · {person.age}
          </span>
        </div>
        <div style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 13.5, lineHeight: 1.45,
          color: SPHERE_INK,
          fontWeight: 500
        }}>
          {person.blurb}
        </div>
      </div>

      {/* Action row */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        flexShrink: 0, marginTop: "auto"
      }}>
        <button onClick={onPass} style={{
          width: 52, height: 52, borderRadius: "50%",
          background: "transparent",
          border: `1.5px solid ${SPHERE_INK}`,
          color: SPHERE_INK,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", padding: 0, flexShrink: 0
        }}>
          <Icons.Close style={{ width: 18, height: 18 }} />
        </button>

        <button onClick={onConnect} style={{
          flex: 1, height: 52, borderRadius: 999,
          border: "none",
          background: SPHERE_INK,
          color: "#FBF6EC",
          fontFamily: "'Inter', sans-serif",
          fontWeight: 600, fontSize: 15,
          letterSpacing: "-0.005em",
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8
        }}>
          connect
          <Icons.Wave style={{ width: 15, height: 15 }} />
        </button>

        <button onClick={onLike} style={{
          width: 52, height: 52, borderRadius: "50%",
          background: "#3683F1",
          border: "none",
          color: "#F4EBDE",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", padding: 0, flexShrink: 0
        }}>
          <Icons.Heart style={{ width: 18, height: 18 }} />
        </button>
      </div>
    </div>);

}

// Mini map — flat illustration with curving streets, a few blocks and a pin
// marker. Bone background. The `seed` lightly rearranges the streets so each
// group's map looks distinct.
function SphereMiniMap({ seed = 0 }) {
  // Two street patterns to rotate through.
  const a = seed % 2 === 0;
  return (
    <div style={{
      width: "100%",
      height: 96,
      borderRadius: 12,
      background: SPHERE_BG,
      overflow: "hidden",
      position: "relative"
    }}>
      <svg viewBox="0 0 300 96" preserveAspectRatio="none"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        {/* Park / green plot */}
        <rect x={a ? 6 : 190} y={a ? 8 : 12} width={a ? 80 : 96} height={a ? 36 : 44}
        rx="10" fill="#CADC60" opacity="0.65" />
        {/* Water / lake */}
        <path d={a ?
        "M198 70 Q 230 56, 260 70 T 300 76 L 300 96 L 198 96 Z" :
        "M0 60 Q 28 50, 58 62 T 110 68 L 110 96 L 0 96 Z"}
        fill="#BFDDF4" opacity="0.7" />
        {/* Streets — main */}
        <path d={a ?
        "M-4 56 C 60 60, 110 30, 180 36 S 290 50, 304 48" :
        "M-4 40 C 70 38, 130 60, 200 56 S 290 38, 304 42"}
        stroke="#E5DCC9" strokeWidth="9" fill="none" strokeLinecap="round" />
        <path d={a ?
        "M-4 56 C 60 60, 110 30, 180 36 S 290 50, 304 48" :
        "M-4 40 C 70 38, 130 60, 200 56 S 290 38, 304 42"}
        stroke="#FBF6EC" strokeWidth="3" fill="none" strokeDasharray="6 4" />
        {/* Cross street */}
        <line x1={a ? 110 : 170} y1="0" x2={a ? 150 : 130} y2="96"
        stroke="#E5DCC9" strokeWidth="7" strokeLinecap="round" />
      </svg>
      {/* Pin marker */}
      <div style={{
        position: "absolute",
        left: "50%", top: "52%",
        transform: "translate(-50%, -100%)"
      }}>
        <svg viewBox="0 0 24 32" style={{ width: 22, height: 30 }}>
          <path d="M12 1 C 6 1, 2 5, 2 11 C 2 18, 12 31, 12 31 C 12 31, 22 18, 22 11 C 22 5, 18 1, 12 1 Z"
          fill={SPHERE_INK} stroke="#FBF6EC" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="12" cy="11" r="3.5" fill="#FBF6EC" />
        </svg>
      </div>
    </div>);

}

// Group card — same layout as the group lobby (member row + invitation tile
// + shared tags), with a join CTA and a "keep browsing" pill.
function SphereGroupCard({ group, onJoin, onBrowse, accent }) {
  const memberColors = ["kiwi", "pink", "marigold", "ember", "lilac", "babyblue"];
  const top4 = group.members.slice(0, 4);
  const groupColor = groupAccent(group);

  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
      padding: "0 22px 12px",
      overflowY: "auto", overscrollBehavior: "contain"
    }}>
      {/* Title — italic serif */}
      <div style={{ marginBottom: 8, flexShrink: 0 }}>
        <div style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 11, fontWeight: 700, letterSpacing: "0.10em",
          color: SPHERE_INK2, textTransform: "uppercase",
          marginBottom: 4
        }}>
          a circle for you
        </div>
        <div style={{
          fontFamily: "'Fraunces', serif",
          fontStyle: "normal",

          fontSize: 28,
          lineHeight: 1.02,
          color: SPHERE_INK,
          letterSpacing: "-0.03em", fontWeight: "600"
        }}>
          {group.title}.
        </div>
      </div>

      {/* Member row — clean circular portraits, italic names below */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 6,
        margin: "8px -4px 6px",
        flexShrink: 0
      }}>
        {top4.map((m, i) => {
          const c = SPHERE_PALETTE[memberColors[i % memberColors.length]];
          const rot = i % 2 === 0 ? -4 : 5;
          return (
            <div key={m.id} style={{
              flex: 1,
              display: "flex", flexDirection: "column",
              alignItems: "center", gap: 8
            }}>
              <div style={{
                width: 72, height: 72,
                borderRadius: SPHERE_SHAPES[i % SPHERE_SHAPES.length],
                background: c.bg,
                overflow: "hidden",
                transform: `rotate(${rot}deg)`
              }}>
                <img src={m.face} alt={m.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%" }}
                draggable={false} />
              </div>
              <span style={{
                fontFamily: "'Fraunces', serif",
                fontStyle: "italic",
                fontWeight: 600,
                fontSize: 12.5,
                color: SPHERE_INK,
                background: "#FBF6EC",
                padding: "3px 12px",
                borderRadius: 999,
                transform: `rotate(${-rot * 0.5}deg)`
              }}>
                {m.name}
              </span>
            </div>);

        })}
      </div>

      {/* Invitation eyebrow + cream tile */}
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 11, fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2, textTransform: "uppercase",
        margin: "10px 0 8px 4px",
        flexShrink: 0
      }}>
        the invitation
      </div>
      <div style={{
        background: "#FBF6EC",
        borderRadius: 18,
        padding: "14px 16px 16px",
        marginBottom: 14,
        flexShrink: 0
      }}>
        <div style={{ display: "inline-flex", marginBottom: 8 }}>
          <span style={{
            fontFamily: "'Fraunces', serif",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 12,
            color: groupColor.ink,
            background: groupColor.bg,
            padding: "3px 11px",
            borderRadius: 999
          }}>
            {group.countdown}
          </span>
        </div>
        <div style={{


          fontSize: 20,
          lineHeight: 1.1,
          color: SPHERE_INK,
          letterSpacing: "-0.03em", fontFamily: "Fraunces", fontWeight: "500"
        }}>
          {group.scene}
        </div>
        <div style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: 12,
          fontWeight: 500,
          color: SPHERE_INK2,
          marginTop: 4,
          marginBottom: 12,
          display: "flex", alignItems: "center", gap: 5
        }}>
          <Icons.Pin style={{ width: 11, height: 11 }} />
          {group.sceneNeighborhood}
        </div>

        {/* Mini map — stylized illustration with a brown pin */}
        <SphereMiniMap seed={(group.id || "").charCodeAt(1) || 1} />
      </div>

      {/* Shared tags */}
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 11, fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2, textTransform: "uppercase",
        margin: "0 0 8px 4px",
        flexShrink: 0
      }}>
        what you share
      </div>
      <div style={{
        display: "flex", flexWrap: "wrap", gap: 6,
        marginBottom: 14, flexShrink: 0
      }}>
        {group.sharedTags.map((tg) => {
          const c = sphereFor(tg);
          return (
            <span key={tg} style={{
              fontFamily: "'Fraunces', serif",
              fontStyle: "italic",
              fontWeight: 500,
              fontSize: 12.5,
              color: c.ink,
              background: c.bg,
              padding: "5px 12px",
              borderRadius: 999,
              whiteSpace: "nowrap"
            }}>
              {window.SOULMATE_DATA.TAG_LABEL[tg] || tg}
            </span>);

        })}
      </div>

      {/* CTAs — join (brown pill) + keep browsing (outline) */}
      <div style={{ marginTop: "auto", flexShrink: 0 }}>
        <button onClick={onJoin} style={{
          width: "100%", height: 50, borderRadius: 999,
          border: "none",
          background: SPHERE_INK,
          color: "#FBF6EC",
          fontFamily: "'Inter', sans-serif",
          fontWeight: 600, fontSize: 15,
          letterSpacing: "-0.005em",
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          marginBottom: 8
        }}>
          join this circle
          <Icons.Arrow style={{ width: 16, height: 16 }} />
        </button>

        <button onClick={onBrowse} style={{
          width: "100%", height: 44, borderRadius: 999,
          background: "transparent",
          border: `1.5px solid ${SPHERE_INK}`,
          color: SPHERE_INK,
          fontFamily: "'Inter', sans-serif",
          fontWeight: 600, fontSize: 13.5,
          letterSpacing: "-0.005em",
          cursor: "pointer"
        }}>
          keep browsing
        </button>
      </div>
    </div>);

}

// Pastel tile with a small chip label on top — echoes "fun / health / career" chips.
function SphereInfoTile({ chip, chipColor, body }) {
  const c = SPHERE_PALETTE[chipColor] || SPHERE_PALETTE.kiwi;
  return (
    <div style={{
      background: "#FBF6EC",
      borderRadius: 14,
      padding: "10px 12px 11px"
    }}>
      <div style={{ display: "inline-flex", marginBottom: 6 }}>
        <span style={{
          fontFamily: "'Fraunces', serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 11.5,
          color: c.ink,
          background: c.bg,
          padding: "2px 9px",
          borderRadius: 999
        }}>
          {chip}
        </span>
      </div>
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 13.5, fontWeight: 600,
        color: SPHERE_INK,
        lineHeight: 1.25,
        letterSpacing: "-0.01em"
      }}>
        {body}
      </div>
    </div>);

}

// Sphere-style Explore — composes the header, tab switcher, and active card.
function SphereExplorePage({ tab, setTab, peopleIdx, setPeopleIdx, groupIdx, setGroupIdx,
  accent, onNavigate, currentUser, matchStyle = "weight", setActiveGroupIdx }) {
  const data = window.SOULMATE_DATA;
  const person = data.PEOPLE[peopleIdx % data.PEOPLE.length];
  const group = data.GROUPS[groupIdx % data.GROUPS.length];

  function navigateToPersonGroup(personId) {
    const idx = data.GROUPS.findIndex(g => g.members.some(m => m.id === personId));
    const target = idx >= 0 ? idx : 0;
    setGroupIdx(target);
    setTab("group");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <SphereHeader avatarSrc={currentUser.face} accent={accent} onAvatarClick={() => onNavigate("me")} />
      <SphereTabSwitcher value={tab} onChange={setTab} />
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        {tab === "people" ?
        <SpherePeopleCard
          key={person.id}
          person={person}
          currentUserTags={currentUser.tags}
          blobSeed={peopleIdx}
          accent={accent}
          matchStyle={matchStyle}
          onPass={() => setPeopleIdx((i) => (i + 1) % data.PEOPLE.length)}
          onLike={() => setPeopleIdx((i) => (i + 1) % data.PEOPLE.length)}
          onConnect={() => navigateToPersonGroup(person.id)} /> :

        <SphereGroupCard
          key={group.id}
          group={group}
          accent={accent}
          onJoin={() => { setActiveGroupIdx && setActiveGroupIdx(groupIdx % data.GROUPS.length); onNavigate("chat"); }}
          onBrowse={() => setGroupIdx((i) => (i + 1) % data.GROUPS.length)} />
        }
      </div>
    </div>);
}

// Eyebrow label shared across sphere screens.
function SphereSectionLabel({ children }) {
  return (
    <div style={{
      fontFamily: "'Inter', sans-serif",
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: "0.10em",
      color: SPHERE_INK2,
      textTransform: "uppercase",
      margin: "0 0 10px 4px"
    }}>
      {children}
    </div>);

}

// Register sphere style. Background is bone, Explore replaces the default page.
window.SOULMATE_STYLES = window.SOULMATE_STYLES || {};
window.SOULMATE_STYLES.sphere = {
  bg: SPHERE_BG,
  ink: SPHERE_INK,
  Explore: SphereExplorePage
};

window.groupAccent = groupAccent;
Object.assign(window, {
  SphereExplorePage, SpherePeopleCard, SphereGroupCard,
  SphereHeader, SphereTabSwitcher, VibeSphere, SphereInfoTile,
  SphereSectionLabel, SettingsMenu,
  SPHERE_PALETTE, SPHERE_BG, SPHERE_INK, SPHERE_INK2, SPHERE_SHAPES, sphereFor
});