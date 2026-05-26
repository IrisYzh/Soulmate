// v3 cards — serif typography refresh. Blob photo retained but with elegant serif
// names, italic accents, and an editorial headline above each card.
(function () {
  // Lookup the v2 BlobPhoto + Morandi palettes (they're already on window).
  const Blob = window.BlobPhoto;
  const Cluster = window.FusedBlobCluster;

  // Serif font stack — Fraunces is loaded in soulmate.html.
  const SERIF = "'Fraunces', 'Times New Roman', serif";
  const SANS = "'Inter', sans-serif";

  function EditorialHeadline({ children, prefix }) {
    return (
      <div style={{
        padding: "2px 22px 14px",
        flexShrink: 0,
      }}>
        {prefix && (
          <div style={{
            fontFamily: SANS,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.16em",
            color: COLORS.ink3,
            textTransform: "uppercase",
            marginBottom: 6,
          }}>
            {prefix}
          </div>
        )}
        <h2 style={{
          margin: 0,
          fontFamily: SERIF,
          fontSize: 28,
          fontWeight: 500,
          fontStyle: "italic",
          letterSpacing: "-0.01em",
          color: COLORS.ink,
          lineHeight: 1,
        }}>
          {children}
        </h2>
      </div>
    );
  }

  function SerifPill({ children, dark = false, onClick, icon: Icon }) {
    return (
      <button onClick={onClick} style={{
        background: dark ? COLORS.ink : "#fff",
        color: dark ? "#fff" : COLORS.ink,
        border: dark ? "none" : `1px solid rgba(15,30,50,0.14)`,
        borderRadius: 999,
        padding: "9px 16px",
        fontSize: 14,
        fontWeight: 500,
        fontStyle: "italic",
        fontFamily: SERIF,
        cursor: "pointer",
        boxShadow: dark
          ? "0 6px 14px rgba(15,40,60,0.22)"
          : "0 4px 10px rgba(15,40,60,0.06)",
        display: "flex", alignItems: "center", gap: 6,
        flexShrink: 0,
      }}>
        {Icon && <Icon style={{ width: 13, height: 13 }} />}
        {children}
      </button>
    );
  }

  function PeopleCard({ person, currentUserTags, onPass, onLike, onConnect, blobSeed, accent }) {
    const sharedCount = currentUserTags.filter(t => person.tags.includes(t)).length;
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
      }}>
        <EditorialHeadline prefix="Today · for you">
          Find a soul,<br />not just a face.
        </EditorialHeadline>

        {/* card */}
        <div style={{
          position: "relative",
          margin: "0 22px",
          borderRadius: 28,
          background: person.palette.card,
          flex: "1 1 auto",
          minHeight: 0,
          overflow: "hidden",
          boxShadow: "0 18px 36px rgba(15,40,60,0.10)",
        }}>
          {/* shared chip */}
          <div style={{
            position: "absolute", top: 14, left: 14, zIndex: 2,
            background: "#fff",
            color: COLORS.ink,
            borderRadius: 999,
            padding: "5px 11px 5px 6px",
            fontSize: 11.5, fontWeight: 500,
            fontFamily: SERIF, fontStyle: "italic",
            display: "flex", alignItems: "center", gap: 6,
            boxShadow: "0 4px 10px rgba(15,40,60,0.08)",
          }}>
            <span style={{
              width: 18, height: 18, borderRadius: "50%",
              background: accent, color: "#fff",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
              <Icons.Heart style={{ width: 10, height: 10 }} />
            </span>
            {sharedCount} kindred
          </div>

          {/* age chip */}
          <div style={{
            position: "absolute", top: 14, right: 14, zIndex: 2,
            background: "rgba(255,255,255,0.85)",
            color: COLORS.ink,
            borderRadius: 999,
            padding: "4px 12px",
            fontSize: 12.5, fontWeight: 500, fontFamily: SERIF, fontStyle: "italic",
          }}>
            {person.age}
          </div>

          {/* blob photo */}
          <div style={{
            position: "absolute",
            top: 38, left: "50%", transform: "translateX(-50%)",
            width: "78%", aspectRatio: "1 / 1.05",
          }}>
            <Blob src={person.face} alt={person.name} width="100%" height="100%" seed={blobSeed} />
          </div>

          {/* bottom info — serif italic name, sans subtitle */}
          <div style={{
            position: "absolute", bottom: 16, left: 20, right: 14,
            display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12,
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: SERIF,
                fontSize: 32, fontWeight: 500, fontStyle: "italic",
                letterSpacing: "-0.015em",
                color: COLORS.ink,
                lineHeight: 1,
              }}>
                {person.name}
              </div>
              <div style={{
                marginTop: 5,
                fontFamily: SANS,
                fontSize: 11.5, fontWeight: 500,
                color: COLORS.ink2,
                display: "inline-flex", alignItems: "center", gap: 5,
                letterSpacing: "0.02em",
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: "50%",
                  background: "#37C879",
                }} />
                Active now · {person.city}
              </div>
            </div>
            <SerifPill dark onClick={onConnect} icon={Icons.Wave}>Say hi</SerifPill>
          </div>
        </div>

        {/* blurb (serif italic) + tags */}
        <div style={{ padding: "14px 22px 0", flexShrink: 0 }}>
          <p style={{
            margin: "0 0 10px",
            fontFamily: SERIF,
            fontSize: 14, fontWeight: 400,
            fontStyle: "italic",
            lineHeight: 1.5,
            color: COLORS.ink2,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}>
            &ldquo;{person.blurb}&rdquo;
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {person.tags.slice(0, 4).map((tg) => {
              const shared = currentUserTags.includes(tg);
              return <Tag key={tg} label={SOULMATE_DATA.TAG_LABEL[tg] || tg} shared={shared} accent={accent} />;
            })}
          </div>
        </div>

        <div style={{
          padding: "12px 22px 10px",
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

  function GroupCard({ group, onJoin, accent }) {
    return (
      <div style={{
        flex: 1, display: "flex", flexDirection: "column", minHeight: 0,
      }}>
        <EditorialHeadline prefix="Circles · forming">
          A table where<br />you&rsquo;d belong.
        </EditorialHeadline>

        <div style={{
          position: "relative",
          margin: "0 22px",
          borderRadius: 28,
          background: group.palette.card,
          flex: "1 1 auto",
          minHeight: 0,
          overflow: "hidden",
          boxShadow: "0 18px 36px rgba(15,40,60,0.10)",
        }}>
          {/* active chip */}
          <div style={{
            position: "absolute", top: 14, right: 14, zIndex: 2,
            background: "#fff",
            borderRadius: 999,
            padding: "5px 12px 5px 9px",
            fontSize: 11.5, fontWeight: 500,
            fontFamily: SERIF, fontStyle: "italic",
            color: COLORS.ink,
            display: "flex", alignItems: "center", gap: 6,
            boxShadow: "0 4px 10px rgba(15,40,60,0.08)",
          }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%",
              background: "#37C879",
              animation: "pulse-dot 1.6s ease-in-out infinite",
            }} />
            {group.activeCount} active
          </div>

          {/* cluster */}
          <div style={{
            position: "absolute",
            top: 38, left: "50%", transform: "translateX(-50%)",
            width: "82%", aspectRatio: "1 / 0.92",
          }}>
            <Cluster members={group.members} />
          </div>

          {/* bottom info */}
          <div style={{
            position: "absolute", bottom: 16, left: 22, right: 14,
            display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12,
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontFamily: SERIF,
                fontSize: 26, fontWeight: 500, fontStyle: "italic",
                letterSpacing: "-0.015em",
                color: COLORS.ink,
                lineHeight: 1.05,
              }}>
                {group.title}
              </div>
              <div style={{
                marginTop: 5,
                fontFamily: SANS,
                fontSize: 11.5, fontWeight: 500,
                color: COLORS.ink2,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                letterSpacing: "0.02em",
              }}>
                {group.scene}
              </div>
            </div>
            <SerifPill dark onClick={onJoin} icon={Icons.Arrow}>Join now</SerifPill>
          </div>
        </div>

        {/* vibe (serif italic) + tags */}
        <div style={{ padding: "14px 22px 0", flexShrink: 0 }}>
          <p style={{
            margin: "0 0 10px",
            fontFamily: SERIF,
            fontSize: 14, fontWeight: 400, fontStyle: "italic",
            lineHeight: 1.5,
            color: COLORS.ink2,
          }}>
            &ldquo;{group.vibe}&rdquo;
            <span style={{
              fontFamily: SANS, fontStyle: "normal", fontWeight: 600,
              fontSize: 11.5, letterSpacing: "0.02em",
              color: COLORS.ink3, marginLeft: 6,
            }}>· {group.countdown}</span>
          </p>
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

  window.SOULMATE_CARDS = window.SOULMATE_CARDS || {};
  window.SOULMATE_CARDS.v3 = { PeopleCard, GroupCard };
})();
