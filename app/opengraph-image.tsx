import { ImageResponse } from "next/og"
import { site } from "@/lib/site"

// The preview card shown when the site is shared (LinkedIn, Slack, iMessage, ...).

export const alt = `${site.name} | ${site.title}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const highlights = ["8+ years", "AWS Solutions Architect - Professional", "TypeScript · Python · C#/.NET"]

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#0b0b0c",
          color: "#fafafa",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, color: "#9ca3af" }}>dillonharless.com</div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -2 }}>{site.name}</div>
          <div style={{ display: "flex", fontSize: 44, marginTop: 12, color: "#60a5fa" }}>{site.title}</div>
          <div style={{ display: "flex", fontSize: 36, marginTop: 8, color: "#d1d5db" }}>{site.focus}</div>
        </div>

        <div style={{ display: "flex" }}>
          {highlights.map((highlight) => (
            <div
              key={highlight}
              style={{
                display: "flex",
                fontSize: 26,
                padding: "10px 22px",
                marginRight: 16,
                borderRadius: 999,
                border: "2px solid #374151",
                color: "#e5e7eb",
              }}
            >
              {highlight}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  )
}
