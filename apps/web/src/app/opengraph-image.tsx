import { ImageResponse } from "next/og";

export const alt = "UniCebim — Öğrenci bütçe takip uygulaması";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social share card, generated at request time.
 *
 * Rendering it here instead of committing a PNG means the card can never drift
 * from the brand, and every route that wants its own card just re-exports this
 * with different copy.
 */
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0057E8",
          padding: "72px 80px",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "rgba(255,255,255,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            {/* The lira sign is outside the OG renderer's default font, which
                fails the build; the brand initial renders reliably. */}
            U
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>UniCebim</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              letterSpacing: -2.5,
              lineHeight: 1.05,
              maxWidth: 900,
            }}
          >
            Ayın 20&apos;sinde paran bitiyor mu?
          </div>
          <div style={{ fontSize: 32, opacity: 0.9, maxWidth: 820, lineHeight: 1.35 }}>
            Bugün ne kadar harcayabileceğini gösteren öğrenci bütçe uygulaması.
          </div>
        </div>

        <div style={{ display: "flex", gap: 36, fontSize: 24, opacity: 0.85 }}>
          <div style={{ display: "flex" }}>Ücretsiz</div>
          <div style={{ display: "flex" }}>Web + mobil</div>
          <div style={{ display: "flex" }}>unicebim.com</div>
        </div>
      </div>
    ),
    size,
  );
}
