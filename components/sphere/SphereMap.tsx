// Real-map preview for a circle's meeting place.
//
// Uses the Google Maps embed iframe — no API key, no cost, no JS SDK.
// The `query` is just URL-encoded into the `q=` param, so anything that's
// searchable on maps.google.com works: a venue name, an address, or just
// a neighborhood ("Capitol Hill, Seattle"). If geocoding fails, Google
// falls back to a wider area rather than a blank map.
//
// Sphere style: same bone background + 12px rounded corners as the old
// stylised SVG, so the surrounding card layout is unchanged.

import { SPHERE_BG } from "./tokens"

export default function SphereMap({
  query,
  height = 160,
  title = "Meetup location",
}: {
  query: string
  /** Container height in px. */
  height?: number
  /** Accessible title for the iframe. */
  title?: string
}) {
  const trimmed = query?.trim() ?? ""
  const src = `https://www.google.com/maps?q=${encodeURIComponent(trimmed || "map")}&output=embed`

  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: 12,
        background: SPHERE_BG,
        overflow: "hidden",
        position: "relative",
      }}
    >
      <iframe
        src={src}
        title={title}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        style={{
          width: "100%",
          height: "100%",
          border: 0,
          display: "block",
        }}
      />
    </div>
  )
}
