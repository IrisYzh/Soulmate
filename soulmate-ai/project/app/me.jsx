// Me page — Sphere aesthetic.
// Photos on top, then editable Soul story + Vibes, then new stats (meets &
// events). The "re-shoot" entry leads to a multi-step intake (name/age/city,
// then photos) that mirrors a fresh onboarding flow.

function MePage({ accent, currentUser, onNavigate, mode, setMode }) {
  const displayName = currentUser.name === "You" ? "Wren" : currentUser.name;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <SphereHeader
        avatarSrc={currentUser.face}
        accent={accent}
        onAvatarClick={() => {}} />

      <div style={{
        padding: "4px 22px 14px",
        flexShrink: 0,
        display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 800,
            fontSize: 36,
            lineHeight: 1,
            color: SPHERE_INK,
            letterSpacing: "-0.03em"
          }}>
            Hello,
          </div>
          <div style={{
            fontFamily: "'Fraunces', serif",
            fontWeight: 800,
            fontStyle: "italic",
            fontSize: 36,
            lineHeight: 1,
            color: "#3683F1",
            letterSpacing: "-0.03em",
            marginTop: 2
          }}>
            {displayName}!
          </div>
        </div>

        <button onClick={() => setMode(mode === "profile" ? "upload" : "profile")} style={{
          padding: "8px 14px",
          borderRadius: 999,
          background: "transparent",
          border: `1.5px solid ${SPHERE_INK}`,
          color: SPHERE_INK,
          fontFamily: "'Inter', sans-serif",
          fontWeight: 600,
          fontSize: 12,
          letterSpacing: "-0.005em",
          cursor: "pointer",
          display: "flex", alignItems: "center", gap: 5,
          flexShrink: 0
        }}>
          <Icons.Refresh style={{ width: 11, height: 11 }} />
          {mode === "profile" ? "re-shoot" : "demo"}
        </button>
      </div>

      <div style={{
        flex: 1, padding: "0 22px 16px",
        overflowY: "auto", overscrollBehavior: "contain"
      }}>
        {mode === "profile"
          ? <SoulProfileSphere accent={accent} currentUser={currentUser} displayName={displayName} />
          : <UploadFlowSphere accent={accent} onComplete={() => setMode("profile")} />}
      </div>
    </div>
  );
}

function SoulProfileSphere({ accent, currentUser, displayName }) {
  const [soul, setSoul] = React.useState(currentUser.soulText);
  const [tags, setTags] = React.useState(currentUser.tags);
  const [editingSoul, setEditingSoul] = React.useState(false);
  const [editingTags, setEditingTags] = React.useState(false);

  return (
    <div>
      {/* Two photos at the top */}
      <SphereSectionLabel>your two photos</SphereSectionLabel>
      <div style={{ display: "flex", gap: 14, marginBottom: 22 }}>
        <SpherePhotoCard
          src={currentUser.face}
          label="face"
          color="pink"
          seed={1} />
        <SpherePhotoCard
          src={currentUser.spaceSrc}
          label="space"
          color="kiwi"
          seed={2}
          locked />
      </div>

      {/* Soul story — editable */}
      <EditableSectionLabel
        label="your soul"
        editing={editingSoul}
        onToggle={() => setEditingSoul((e) => !e)} />
      <div style={{
        background: "#FBF6EC",
        borderRadius: 20,
        padding: "16px 18px 18px",
        marginBottom: 18,
        border: editingSoul ? `1.5px solid ${SPHERE_INK}` : "1.5px solid transparent"
      }}>
        <div style={{ display: "inline-flex", marginBottom: 10 }}>
          <span style={{
            fontFamily: "'Fraunces', serif",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 12,
            color: SPHERE_INK,
            background: "#F1B5DE",
            padding: "3px 11px",
            borderRadius: 999
          }}>
            read in 28s · gpt-4o vision
          </span>
        </div>
        {editingSoul ? (
          <textarea
            value={soul}
            onChange={(e) => setSoul(e.target.value)}
            autoFocus
            style={{
              width: "100%",
              minHeight: 90,
              resize: "vertical",
              border: "none",
              outline: "none",
              background: "transparent",
              color: SPHERE_INK,
              fontFamily: "'Fraunces', serif",
              fontSize: 16,
              fontWeight: 500,
              lineHeight: 1.4,
              letterSpacing: "-0.01em",
              padding: 0
            }} />
        ) : (
          <p style={{
            margin: 0,
            fontFamily: "'Fraunces', serif",
            fontSize: 16,
            fontWeight: 500,
            lineHeight: 1.4,
            color: SPHERE_INK,
            letterSpacing: "-0.01em"
          }}>
            {soul}
          </p>
        )}
      </div>

      {/* Vibes — editable. Tap a sphere to remove; tap (+) to add. */}
      <EditableSectionLabel
        label="vibes the AI saw"
        editing={editingTags}
        onToggle={() => setEditingTags((e) => !e)} />
      <VibesGrid
        tags={tags}
        setTags={setTags}
        editing={editingTags} />

      {/* What's happening — meets + events + likes + circles */}
      <SphereSectionLabel>what&rsquo;s happening</SphereSectionLabel>
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 10,
        marginBottom: 18
      }}>
        <SphereStatTile chip="meets"   chipColor="pink"     value={String(currentUser.stats.meets)}   sub="people met IRL" />
        <SphereStatTile chip="events"  chipColor="kiwi"     value={String(currentUser.stats.events)}  sub="circles attended" />
        <SphereStatTile chip="likes"   chipColor="marigold" value={String(currentUser.stats.likes)}   sub="this week" />
        <SphereStatTile chip="circles" chipColor="babyblue" value={String(currentUser.stats.circles)} sub="active now" />
      </div>
    </div>
  );
}

// Section label with an inline edit pencil toggle.
function EditableSectionLabel({ label, editing, onToggle }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      margin: "0 0 10px 4px"
    }}>
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2,
        textTransform: "uppercase"
      }}>
        {label}
      </div>
      <button onClick={onToggle} style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        padding: "4px 10px",
        borderRadius: 999,
        background: editing ? SPHERE_INK : "transparent",
        border: `1.2px solid ${SPHERE_INK}`,
        color: editing ? "#FBF6EC" : SPHERE_INK,
        fontFamily: "'Inter', sans-serif",
        fontWeight: 600,
        fontSize: 10.5,
        letterSpacing: "-0.005em",
        cursor: "pointer"
      }}>
        <Icons.Edit style={{ width: 10, height: 10 }} />
        {editing ? "done" : "edit"}
      </button>
    </div>
  );
}

// Vibe spheres grid with edit affordance: tap to remove (shows × overlay
// in edit mode); a "+" tile opens a small picker of unused tags.
function VibesGrid({ tags, setTags, editing }) {
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const ALL_TAGS = Object.keys(window.SOULMATE_DATA.TAG_LABEL);
  const remaining = ALL_TAGS.filter((tg) => !tags.includes(tg));
  const visible = tags.slice(0, 6);

  return (
    <>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 10,
        marginBottom: 16
      }}>
        {visible.map((tg, i) => (
          <div key={tg} style={{
            aspectRatio: "1 / 1",
            display: "flex", alignItems: "center", justifyContent: "center",
            position: "relative"
          }}>
            {/* Same squircle blob used on the People card */}
            {(() => {
              const tagColor = sphereFor(tg);
              const label = window.SOULMATE_DATA.TAG_LABEL[tg] || tg;
              const sz = label.length >= 10 ? 100 : label.length >= 6 ? 96 : 88;
              return (
                <div style={{
                  width: sz, height: sz,
                  borderRadius: TAG_SHAPES[i % TAG_SHAPES.length],
                  background: tagColor.bg,
                  color: tagColor.ink,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  textAlign: "center",
                  padding: "6px 10px",
                  fontFamily: "'Inter', sans-serif",
                  fontStyle: "normal",
                  fontWeight: 600,
                  fontSize: 14,
                  letterSpacing: "-0.01em",
                  lineHeight: 1.2,
                }}>
                  {label}
                </div>
              );
            })()}
            {editing && (
              <button onClick={() => setTags(tags.filter((t) => t !== tg))} style={{
                position: "absolute",
                top: 4, right: 4,
                width: 26, height: 26,
                borderRadius: "50%",
                background: SPHERE_INK,
                border: `2px solid ${SPHERE_BG}`,
                color: "#FBF6EC",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", padding: 0
              }}>
                <Icons.Close style={{ width: 10, height: 10 }} />
              </button>
            )}
          </div>
        ))}
        {editing && visible.length < 6 && remaining.length > 0 && (
          <button onClick={() => setPickerOpen(true)} style={{
            aspectRatio: "1 / 1",
            border: `2px dashed ${SPHERE_INK}`,
            borderRadius: SPHERE_SHAPES[(visible.length) % SPHERE_SHAPES.length],
            background: "transparent",
            color: SPHERE_INK,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
            margin: "0 6px"
          }}>
            <Icons.Plus style={{ width: 20, height: 20 }} />
          </button>
        )}
      </div>

      {/* Picker — list of remaining tags as small chips */}
      {pickerOpen && (
        <>
          <div onClick={() => setPickerOpen(false)} style={{
            position: "fixed", inset: 0, zIndex: 30,
            background: "rgba(23,20,21,0.32)"
          }} />
          <div style={{
            position: "fixed", left: "50%", bottom: 32,
            transform: "translateX(-50%)",
            width: "min(360px, 86vw)",
            background: "#FBF6EC",
            border: `1.5px solid ${SPHERE_INK}`,
            borderRadius: 22,
            padding: "18px 20px 20px",
            zIndex: 31
          }}>
            <div style={{
              fontFamily: "'Fraunces', serif",
              fontWeight: 800,
              fontStyle: "italic",
              fontSize: 22,
              color: SPHERE_INK,
              letterSpacing: "-0.02em",
              marginBottom: 12
            }}>
              add a vibe.
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {remaining.map((tg) => {
                const c = sphereFor(tg);
                return (
                  <button key={tg} onClick={() => {
                    setTags([...tags, tg]);
                    setPickerOpen(false);
                  }} style={{
                    fontFamily: "'Inter', sans-serif",
                    fontWeight: 600,
                    fontSize: 13,
                    color: c.ink,
                    background: c.bg,
                    padding: "7px 14px",
                    borderRadius: 999,
                    border: "none",
                    cursor: "pointer"
                  }}>
                    {window.SOULMATE_DATA.TAG_LABEL[tg]}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
}

function SpherePhotoCard({ src, label, color, seed, locked }) {
  const c = SPHERE_PALETTE[color] || SPHERE_PALETTE.kiwi;
  return (
    <div style={{
      flex: 1,
      aspectRatio: "1 / 1.15",
      position: "relative"
    }}>
      <div style={{
        width: "100%", height: "100%",
        borderRadius: SPHERE_SHAPES[seed % SPHERE_SHAPES.length],
        background: c.bg,
        overflow: "hidden"
      }}>
        <img src={src} alt={label}
        style={{
          width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "center 25%"
        }}
        draggable={false} />
      </div>
      <div style={{
        position: "absolute", bottom: -6, left: "50%",
        transform: "translateX(-50%) rotate(-3deg)",
        background: "#FBF6EC",
        color: SPHERE_INK,
        fontFamily: "'Fraunces', serif",
        fontStyle: "italic",
        fontWeight: 600,
        fontSize: 13,
        padding: "3px 12px",
        borderRadius: 999,
        whiteSpace: "nowrap",
        display: "inline-flex", alignItems: "center", gap: 5
      }}>
        {locked && <Icons.Lock style={{ width: 10, height: 10 }} />}
        {label}
      </div>
    </div>
  );
}

function SphereStatTile({ chip, chipColor, value, sub }) {
  const c = SPHERE_PALETTE[chipColor] || SPHERE_PALETTE.kiwi;
  return (
    <div style={{
      background: "#FBF6EC",
      borderRadius: 16,
      padding: "12px 14px 13px"
    }}>
      <div style={{ display: "inline-flex", marginBottom: 8 }}>
        <span style={{
          fontFamily: "'Fraunces', serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 11.5,
          color: c.ink,
          background: c.bg,
          padding: "2px 10px",
          borderRadius: 999
        }}>
          {chip}
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
        <div style={{
          fontFamily: "'Fraunces', serif",
          fontWeight: 800,
          fontSize: 32,
          lineHeight: 1,
          color: SPHERE_INK,
          letterSpacing: "-0.03em"
        }}>
          {value}
        </div>
        {sub && (
          <div style={{
            fontFamily: "'Inter', sans-serif",
            fontSize: 11,
            fontWeight: 500,
            color: SPHERE_INK2,
            letterSpacing: "-0.005em"
          }}>
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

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
    </div>
  );
}

// Multi-step intake flow — name/age/city → photos → analyzing.
function UploadFlowSphere({ accent, onComplete }) {
  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState({
    name: "Wren",
    age: "28",
    city: "Seattle"
  });
  const [faceFilled, setFaceFilled] = React.useState(false);
  const [spaceFilled, setSpaceFilled] = React.useState(false);

  React.useEffect(() => {
    if (step === 2) {
      const t = setTimeout(onComplete, 2400);
      return () => clearTimeout(t);
    }
  }, [step]);

  // Step header — eyebrow + headline + progress dots
  const stepHeader = (
    <div style={{ marginBottom: 18 }}>
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 11, fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2, textTransform: "uppercase",
        marginBottom: 8
      }}>
        step {step + 1} of 3
      </div>
      <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            flex: 1,
            height: 5,
            borderRadius: 999,
            background: i <= step ? SPHERE_INK : "rgba(23,20,21,0.12)"
          }} />
        ))}
      </div>
    </div>
  );

  if (step === 0) {
    return (
      <div>
        {stepHeader}
        <p style={{
          margin: "0 0 20px",
          fontFamily: "'Fraunces', serif",
          fontSize: 18,
          fontWeight: 700,
          lineHeight: 1.25,
          color: SPHERE_INK,
          letterSpacing: "-0.02em"
        }}>
          first, the basics.<br />
          <span style={{ fontStyle: "italic", color: "#3683F1" }}>tell us who you are.</span>
        </p>

        <SphereField label="name"     value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Wren" />
        <SphereField label="age"      value={form.age}  onChange={(v) => setForm({ ...form, age: v })}  placeholder="28" type="number" />
        <SphereField label="location" value={form.city} onChange={(v) => setForm({ ...form, city: v })} placeholder="Seattle" />

        <button
          onClick={() => setStep(1)}
          disabled={!form.name || !form.age || !form.city}
          style={{
            width: "100%",
            height: 52,
            borderRadius: 999,
            border: "none",
            cursor: (form.name && form.age && form.city) ? "pointer" : "not-allowed",
            background: (form.name && form.age && form.city) ? SPHERE_INK : "#D8CFC4",
            color: (form.name && form.age && form.city) ? "#FBF6EC" : "#8A7F76",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: 15,
            letterSpacing: "-0.005em",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            marginTop: 12
          }}>
          next · photos
          <Icons.Arrow style={{ width: 14, height: 14 }} />
        </button>
      </div>
    );
  }

  if (step === 1) {
    const ready = faceFilled && spaceFilled;
    return (
      <div>
        {stepHeader}
        <p style={{
          margin: "0 0 20px",
          fontFamily: "'Fraunces', serif",
          fontSize: 18,
          fontWeight: 700,
          lineHeight: 1.25,
          color: SPHERE_INK,
          letterSpacing: "-0.02em"
        }}>
          one face, one space.<br />
          <span style={{ fontStyle: "italic", color: "#3683F1" }}>let the AI read your vibe.</span>
        </p>

        <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
          <SphereUploadDrop
            label="face"
            color="pink"
            seed={1}
            filled={faceFilled}
            previewSrc="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=300&q=80&auto=format&fit=crop"
            onClick={() => setFaceFilled(true)} />
          <SphereUploadDrop
            label="space"
            color="kiwi"
            seed={2}
            filled={spaceFilled}
            previewSrc="https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=300&q=80&auto=format&fit=crop"
            onClick={() => setSpaceFilled(true)} />
        </div>

        <button
          onClick={() => setStep(2)}
          disabled={!ready}
          style={{
            width: "100%",
            height: 52,
            borderRadius: 999,
            border: "none",
            cursor: ready ? "pointer" : "not-allowed",
            background: ready ? SPHERE_INK : "#D8CFC4",
            color: ready ? "#FBF6EC" : "#8A7F76",
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600,
            fontSize: 15,
            letterSpacing: "-0.005em",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8
          }}>
          generate soul profile
          <Icons.Spark style={{ width: 14, height: 14 }} />
        </button>

        <div style={{ marginTop: 10, display: "flex", justifyContent: "center" }}>
          <button onClick={() => setStep(0)} style={{
            fontFamily: "'Inter', sans-serif",
            fontWeight: 600, fontSize: 12,
            color: SPHERE_INK2,
            background: "transparent", border: "none",
            cursor: "pointer", padding: "8px 14px",
            letterSpacing: "-0.005em"
          }}>
            ← back to basics
          </button>
        </div>
      </div>
    );
  }

  // Step 2 — analyzing
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: 14, padding: "60px 0",
      textAlign: "center"
    }}>
      <div style={{
        width: 96, height: 96,
        borderRadius: "44% 56% 52% 48% / 50% 46% 54% 50%",
        background: "#3683F1",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#F4EBDE"
      }}>
        <Icons.Spark style={{ width: 40, height: 40 }} />
      </div>
      <div style={{
        fontFamily: "'Fraunces', serif",
        fontWeight: 800,
        fontStyle: "italic",
        fontSize: 26,
        color: SPHERE_INK,
        letterSpacing: "-0.03em"
      }}>
        reading your soul…
      </div>
      <AnalyzingDots accent={SPHERE_INK} />
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 12,
        fontWeight: 600,
        color: SPHERE_INK2,
        letterSpacing: "0.04em",
        marginTop: 4
      }}>
        ~28 sec · powered by gpt-4o vision
      </div>
    </div>
  );
}

function SphereField({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{
        fontFamily: "'Inter', sans-serif",
        fontSize: 10.5,
        fontWeight: 700,
        letterSpacing: "0.10em",
        color: SPHERE_INK2,
        textTransform: "uppercase",
        marginBottom: 6,
        paddingLeft: 4
      }}>
        {label}
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "14px 18px",
          borderRadius: 16,
          background: "#FBF6EC",
          border: `1.5px solid ${SPHERE_INK}`,
          outline: "none",
          color: SPHERE_INK,
          fontFamily: "'Fraunces', serif",
          fontStyle: "italic",
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: "-0.01em",
          boxSizing: "border-box"
        }} />
    </div>
  );
}

function SphereUploadDrop({ label, color, seed, filled, previewSrc, onClick, locked }) {
  const c = SPHERE_PALETTE[color] || SPHERE_PALETTE.kiwi;
  return (
    <button onClick={onClick} style={{
      flex: 1,
      aspectRatio: "1 / 1.15",
      borderRadius: SPHERE_SHAPES[seed % SPHERE_SHAPES.length],
      background: filled ? c.bg : "transparent",
      border: filled ? "none" : `2px dashed ${SPHERE_INK}`,
      cursor: "pointer",
      padding: 0,
      overflow: "hidden",
      position: "relative",
      transition: "all 0.25s"
    }}>
      {filled ? (
        <img src={previewSrc} alt={label}
        style={{
          width: "100%", height: "100%",
          objectFit: "cover", objectPosition: "center 25%"
        }}
        draggable={false} />
      ) : (
        <div style={{
          width: "100%", height: "100%",
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          color: SPHERE_INK,
          gap: 6
        }}>
          <Icons.Plus style={{ width: 22, height: 22 }} />
          <div style={{
            fontFamily: "'Fraunces', serif",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: 14
          }}>
            {label}
          </div>
        </div>
      )}
      {filled && (
        <div style={{
          position: "absolute", bottom: 10, left: "50%",
          transform: "translateX(-50%) rotate(-3deg)",
          background: "#FBF6EC",
          color: SPHERE_INK,
          fontFamily: "'Fraunces', serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 12,
          padding: "2px 10px",
          borderRadius: 999,
          whiteSpace: "nowrap",
          display: "inline-flex", alignItems: "center", gap: 4
        }}>
          {locked && <Icons.Lock style={{ width: 10, height: 10 }} />}
          {label}
        </div>
      )}
    </button>
  );
}

Object.assign(window, {
  MePage,
  SoulProfileSphere, UploadFlowSphere,
  SphereStatTile, SpherePhotoCard, SphereUploadDrop, SphereField,
  EditableSectionLabel, VibesGrid
});

function AnalyzingDots({ accent = "currentColor" }) {
  return (
    <span style={{ display: "inline-flex", gap: 3 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: 5, height: 5, borderRadius: "50%",
          background: accent,
          animation: `bounce-dot 1.2s ${i * 0.15}s infinite ease-in-out`
        }} />
      ))}
    </span>
  );
}
window.AnalyzingDots = AnalyzingDots;
