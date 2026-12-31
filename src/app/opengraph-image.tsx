import { ImageResponse } from "next/og";

export const alt = "To Kanmani, From My Heart — 2026 to 2027";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 35%, #172e6e 0%, #070d24 55%, #030612 100%)",
          color: "#f6e6b4",
          padding: 64,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: 8,
            textTransform: "uppercase",
            color: "#d4af37",
            marginBottom: 24,
          }}
        >
          2026 → 2027 · A PRIVATE KEEPSAKE
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 700,
            lineHeight: 1.15,
            color: "#fff4d2",
            marginBottom: 24,
          }}
        >
          To Kanmani, From My Heart
        </div>
        <div
          style={{
            fontSize: 28,
            color: "#cbd5e1",
            maxWidth: 820,
            lineHeight: 1.45,
          }}
        >
          Twelve months of memories, heartfelt words, and a midnight sky waiting for 2027.
        </div>
      </div>
    ),
    { ...size }
  );
}
