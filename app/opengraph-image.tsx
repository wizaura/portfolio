import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { areasServed, person } from "@/components/universe/content";

// The card shown when the site is shared on LinkedIn, WhatsApp, X, Slack…
// Generated at build time, in the glass universe's colours.
export const alt = `${person.name}, ${person.jobTitle}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once at build time, so the image is prerendered rather than drawn
// on every request.
const logo = await readFile(join(process.cwd(), "public/images/logo.png"));
const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

export default async function OpenGraphImage() {
  const markets = [...areasServed.map((area) => area.code), "Worldwide"].join("  ·  ");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "#F0F6FF",
          background:
            "radial-gradient(ellipse 70% 80% at 85% 20%, #1b4f86 0%, #0c2443 45%, #071426 80%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 84,
              height: 84,
              borderRadius: 22,
              border: "1.5px solid rgba(150,215,255,0.35)",
              background: "rgba(72,184,255,0.12)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
            <img src={logoSrc} width={60} height={60} alt="" />
          </div>
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: "#79D0FF" }}>
            OPEN TO NEW PROJECTS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 92, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>
            {person.name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 48,
              fontWeight: 600,
              letterSpacing: -1,
              color: "#8BD8FF",
            }}
          >
            {person.jobTitle}
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 30, color: "#B4C8DC" }}>
            Websites · Web apps · Mobile apps · SEO
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(150,215,255,0.2)",
            paddingTop: 26,
            fontSize: 24,
            color: "#91A8C3",
          }}
        >
          <div style={{ display: "flex" }}>Serving clients in {markets}</div>
          <div style={{ display: "flex", color: "#F0F6FF" }}>{person.email}</div>
        </div>
      </div>
    ),
    size
  );
}
