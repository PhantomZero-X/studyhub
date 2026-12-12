import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import { SUBJECTS } from "@/lib/subjects";

// Rendered once per build into a static /og.png (kept as code so the repo stays text-only).
export const dynamic = "force-static";

export function GET() {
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
          color: "#edeef2",
          fontFamily: "sans-serif",
          backgroundColor: "#08090c",
          backgroundImage:
            "radial-gradient(circle at 50% -10%, rgba(139,123,255,0.45), rgba(8,9,12,0) 60%), linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 56px 56px, 56px 56px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 38, fontWeight: 700 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "linear-gradient(135deg, #8b7bff, #5eead4)",
            }}
          >
            <svg viewBox="0 0 24 24" width="38" height="38">
              <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5A1.5 1.5 0 0 1 4 17.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinejoin="round" />
            </svg>
          </div>
          {SITE_NAME}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.04, letterSpacing: -3, maxWidth: 1000 }}>{SITE_TAGLINE}</div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {SUBJECTS.map((s) => (
              <div
                key={s.slug}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 26,
                  color: "#c4c7d1",
                  padding: "8px 20px",
                  borderRadius: 999,
                  border: "1px solid rgba(255,255,255,0.18)",
                  background: "rgba(255,255,255,0.04)",
                }}
              >
                <div style={{ width: 12, height: 12, borderRadius: 6, background: s.color }} />
                {s.short}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
