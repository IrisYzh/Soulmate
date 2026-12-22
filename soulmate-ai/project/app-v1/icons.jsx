// Icons + reusable visual primitives — flat, playful, light theme.

// Inline SVG icons — all 1.8 stroke, currentColor.
const Icons = {
  Bell: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.86 17.08a23.85 23.85 0 005.45-1.31A8.97 8.97 0 0118 9.75V9a6 6 0 00-12 0v.75a8.97 8.97 0 01-2.31 6.02 23.85 23.85 0 005.45 1.31m5.72 0a24.25 24.25 0 01-5.72 0m5.72 0a3 3 0 11-5.72 0" />
    </svg>
  ),
  Search: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}>
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="m20 20-3.5-3.5" />
    </svg>
  ),
  Close: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" {...p}>
      <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  Heart: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M11.65 20.91l-.03-.02A25.18 25.18 0 017.38 17.74C5.69 16.04 3.25 12.85 3.25 8.93 3.25 5.99 5.71 3.67 8.69 3.67A5.5 5.5 0 0113 5.72 5.5 5.5 0 0117.31 3.67c2.97 0 5.44 2.32 5.44 5.26 0 3.92-2.44 7.11-4.74 9.25a25.18 25.18 0 01-4.24 3.17l-.03.02a.75.75 0 01-.7 0z" />
    </svg>
  ),
  Spark: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.81 15.9L9 18.75l-.81-2.85a4.5 4.5 0 00-3.09-3.09L2.25 12l2.85-.81a4.5 4.5 0 003.09-3.09L9 5.25l.81 2.85a4.5 4.5 0 003.09 3.09L15.75 12l-2.85.81a4.5 4.5 0 00-3.09 3.09zM18.26 8.6L18 9.75l-.26-1.15a3 3 0 00-2.06-2.06L14.53 6.3l1.15-.26a3 3 0 002.06-2.06L18 2.81l.26 1.17a3 3 0 002.06 2.06l1.16.26-1.16.26a3 3 0 00-2.06 2.06z" />
    </svg>
  ),
  Compass: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.5 9.5l-1.5 5-5 1.5 1.5-5 5-1.5z" />
    </svg>
  ),
  Users: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20.5v-1.6a3.4 3.4 0 00-3.4-3.4H6.4A3.4 3.4 0 003 18.9v1.6" />
      <circle cx="10" cy="8" r="3.4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 20.5v-1.6c0-1.5-1-2.8-2.4-3.2M14 4.6a3.4 3.4 0 010 6.6" />
    </svg>
  ),
  User: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <circle cx="12" cy="8" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 20.5a8 8 0 0116 0" />
    </svg>
  ),
  Chat: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 12a8 8 0 0 1-11.6 7.14L4 20l.86-4.4A8 8 0 1 1 20 12Z" />
    </svg>
  ),
  Pin: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M12 2a7 7 0 017 7c0 5.25-7 13-7 13S5 14.25 5 9a7 7 0 017-7zm0 5a2 2 0 100 4 2 2 0 000-4z" />
    </svg>
  ),
  Clock: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7v5l3 2" />
    </svg>
  ),
  Arrow: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
    </svg>
  ),
  Plus: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}>
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
  ),
  Refresh: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 0115.5-6.3M21 4v5h-5M21 12a9 9 0 01-15.5 6.3M3 20v-5h5" />
    </svg>
  ),
  Lock: (p) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}>
      <rect x="5" y="10.5" width="14" height="10.5" rx="2.5" />
      <path strokeLinecap="round" d="M8 10.5V7a4 4 0 018 0v3.5" />
    </svg>
  ),
  Wave: (p) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
      <path d="M14.5 2.6a2 2 0 0 1 2.8 0L20 5.3a2 2 0 0 1 .3 2.5l-1.6 2.4 1.6 1.6a2 2 0 0 1 0 2.8l-4 4a8 8 0 0 1-11.3-11.3l4-4a2 2 0 0 1 2.8 0l1 1L14.5 2.6Z" />
    </svg>
  ),
};

// Solid color tokens — flat, playful, light.
const COLORS = {
  ink: "#0E1A24",
  ink2: "#4A5663",
  ink3: "#8893A0",
  paper: "#FFFFFF",
  hairline: "rgba(13, 30, 50, 0.08)",
  chipBg: "#F0F4F8",
  shadowCard: "0 10px 30px rgba(15, 50, 80, 0.08), 0 2px 6px rgba(15, 50, 80, 0.04)",
  shadowLift: "0 18px 40px rgba(15, 50, 80, 0.14)",
};

// A tilted, rounded-rect photo card. Flat shadow, no blur.
function PhotoCard({ src, alt, width = 200, height = 250, tilt = 0, radius = 26, style }) {
  return (
    <div style={{
      width, height, borderRadius: radius,
      overflow: "hidden",
      transform: `rotate(${tilt}deg)`,
      boxShadow: "0 18px 36px rgba(15, 50, 80, 0.18), 0 2px 6px rgba(15, 50, 80, 0.06)",
      background: "#E6EEF5",
      ...style,
    }}>
      {src ? (
        <img src={src} alt={alt} draggable={false}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%" }} />
      ) : (
        <div style={{
          width: "100%", height: "100%",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "rgba(0,0,0,0.2)",
        }}>
          <Icons.User style={{ width: 56, height: 56 }} />
        </div>
      )}
    </div>
  );
}

// SVG goo filter — kept for legacy fused cluster (used in GroupCard).
const GooFilter = ({ id = "goo" }) => (
  <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
    <defs>
      <filter id={id}>
        <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
        <feColorMatrix in="blur" mode="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="goo" />
        <feComposite in="SourceGraphic" in2="goo" operator="atop" />
      </filter>
    </defs>
  </svg>
);

// Tag chip — flat solid pill. Shared = colored fill, normal = light gray fill.
function Tag({ label, shared, accent = "#2D7CF6" }) {
  if (shared) {
    return (
      <span style={{
        padding: "6px 12px",
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "-0.005em",
        textTransform: "lowercase",
        background: accent,
        color: "#fff",
        whiteSpace: "nowrap",
        boxShadow: "0 2px 6px rgba(15, 50, 80, 0.10)",
      }}>
        {label}
      </span>
    );
  }
  return (
    <span style={{
      padding: "6px 12px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 500,
      letterSpacing: "-0.005em",
      textTransform: "lowercase",
      background: COLORS.chipBg,
      color: COLORS.ink2,
      whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}

Object.assign(window, { Icons, GooFilter, PhotoCard, Tag, COLORS });
